// 店員ガイド：選択肢と簡単なキーワード判定で、ヒアリングしてから商品をすすめる。
// 外部のAIは使わない。適合は商品データだけで判定し、推測はしない。
// 同じ車名でも型式や年式で合うバッテリーが変わるため、必要なときだけ型式と今の型番を聞く。
// あとでAIに差し替える場合も、reply() の入出力（状態・入力 → 返事・選択肢）は同じ形で使える。
// このファイルは商品データを読むので、サーバー側（app/api/clerk）からだけ使う。

import { INITIAL, start, UNKNOWN, type ClerkOption, type ClerkPick, type ClerkReply, type ClerkState } from "./clerk-types";
import {
  batteryGroups,
  compatCodes,
  fitInfo,
  getVehicle,
  isBattery,
  isFeatured,
  listVehicles,
  products,
  vehicleLabel,
  type Product,
  type VehicleRef,
} from "./products";

const ANY_MAKER = "こだわらない";
const RESTART: ClerkOption = { id: "restart", label: "最初からやり直す" };
const DONT_KNOW: ClerkOption = { id: "unknown", label: "分からない" };
const CHECK_NOTE = "年式や仕様で合う型番が変わることがあります。ご注文の前に、いま付いているバッテリーの型番もご確認ください。";

const normalize = (text: string) => text.toUpperCase().replace(/[\s\-‐－ー_・]/g, "");
const known = (value: string | null): value is string => value !== null && value !== UNKNOWN;

function refOf(state: ClerkState): VehicleRef | null {
  return state.vehicle ? { model: state.vehicle, code: known(state.vcode) ? state.vcode : null } : null;
}

function labelOf(state: ClerkState): string {
  const ref = refOf(state);
  return ref ? vehicleLabel(ref) : (state.code ?? "");
}

/** いまの条件（車種・型式・型番・ブランド）に合うバッテリー。 */
function pool(state: ClerkState): Product[] {
  const ref = refOf(state);
  let list = ref ? fitInfo(ref).batteries : products.filter(isBattery);
  if (known(state.code)) {
    const code = normalize(state.code);
    list = list.filter((product) => compatCodes(product).some((c) => normalize(c) === code) || normalize(product.name).startsWith(code));
  }
  if (state.maker) list = list.filter((product) => product.maker === state.maker);
  return list;
}

function toPick(product: Product, reason: string): ClerkPick {
  return { id: product.id, name: product.name, maker: product.maker, featured: isFeatured(product), reason };
}

function ask(state: ClerkState, messages: string[], options: ClerkOption[], placeholder: string | null = null): ClerkReply {
  return { state, messages, options, picks: [], placeholder };
}

function askSymptom(state: ClerkState): ClerkReply {
  return ask({ ...state, step: "symptom" }, ["エンジンのかかりが悪いのですね。当てはまるものはありますか？"], [
    { id: "weak", label: "セルの回りが弱い" },
    { id: "old", label: "2〜3年以上替えていない" },
    { id: "dim", label: "ライトが暗い" },
    { id: "none", label: "どれも当てはまらない" },
  ]);
}

function askVehicle(state: ClerkState, registered: VehicleRef | null, lead: string[]): ClerkReply {
  const options: ClerkOption[] = [];
  if (registered) {
    options.push({ id: `vehicle:${registered.model}${registered.code ? `|${registered.code}` : ""}`, label: `登録中の ${vehicleLabel(registered)}` });
  }
  // 選択肢に出すのは、適合商品の多い車種の上位だけ。ほかの車種は文字入力で探せる。
  for (const vehicle of listVehicles().slice(0, 6)) {
    if (vehicle.key !== registered?.model) options.push({ id: `vehicle:${vehicle.key}`, label: vehicle.key });
  }
  options.push({ id: "unknown", label: "分からない・一覧にない" });
  return ask({ ...state, step: "vehicle" }, [...lead, "お乗りの車種を教えてください。"], options, "車種名か型式を入力（例：シグナスX、AF62）");
}

function askVehicleCode(state: ClerkState, codes: string[], lead: string[]): ClerkReply {
  return ask(
    { ...state, step: "vcode" },
    [...lead, `${state.vehicle}は、型式によって合うバッテリーが変わります。型式を教えてください。多くの車種では、車台番号のハイフンより前の部分です。`],
    [...codes.slice(0, 8).map((code) => ({ id: `vcode:${code}`, label: code })), DONT_KNOW],
    "型式を入力（例：NC39）",
  );
}

function askCode(state: ClerkState, lead: string[]): ClerkReply {
  return ask(
    { ...state, step: "code", vehicle: null, vcode: null, code: null, maker: null },
    [...lead, "いま付いているバッテリーの型番を入力してください。本体の側面や上面に書かれています。"],
    [RESTART],
    "例：YTX4L-BS",
  );
}

function sorry(state: ClerkState, lead: string[]): ClerkReply {
  return ask(
    { ...state, step: "result" },
    [...lead, `申し訳ありません。${labelOf(state)}に合うバッテリーは、いまの商品データでは見つかりませんでした。`],
    [{ id: "code", label: "型番で探す" }, RESTART],
  );
}

/** 足りない情報があれば聞き、そろっていれば結果を出す。 */
function next(state: ClerkState, lead: string[]): ClerkReply {
  // 1. 型式で合う型番が変わる車種は、型式を聞く
  if (state.vehicle && state.vcode === null) {
    const codes = getVehicle(state.vehicle)?.codes ?? [];
    if (codes.length > 1 && fitInfo({ model: state.vehicle, code: null }).ambiguous) return askVehicleCode(state, codes, lead);
  }

  const found = pool({ ...state, maker: null });
  if (found.length === 0) return sorry(state, lead);

  // 2. それでも型番が分かれるときは、いま付いている型番を聞く
  const groups = batteryGroups(found);
  const coded = groups.reduce((sum, group) => sum + group.products.length, 0);
  const split = groups.length > 1 && groups[0].products.length / coded < 0.85;
  if (split && state.code === null) {
    return ask(
      { ...state, step: "battery" },
      [...lead, `${labelOf(state)}には、年式や仕様によって合う型番が${groups.length > 3 ? "いくつか" : `${groups.length}種類`}あります。いま付いているバッテリーの型番はどれですか？本体の側面や上面に書かれています。`],
      [...groups.slice(0, 4).map((group) => ({ id: `code:${group.code}`, label: group.code })), DONT_KNOW],
      "型番を入力（例：YTX7A-BS）",
    );
  }
  if (split && state.code === UNKNOWN) {
    return {
      state: { ...state, step: "result" },
      messages: [...lead, "型番ごとに候補をお出しします。ご注文の前に、いま付いているバッテリーの型番を必ずご確認ください。"],
      options: [RESTART],
      picks: groups.slice(0, 3).map((group) => toPick(group.products[0], `いまの型番が ${group.code} の場合`)),
      placeholder: null,
    };
  }

  // 3. ブランドの希望を聞く
  const makers = [...new Set(found.map((product) => product.maker))];
  if (makers.length > 1 && !state.maker) {
    return ask(
      { ...state, step: "maker" },
      [...lead, `${labelOf(state)}に合うバッテリーが ${found.length}点あります。ブランドのご希望はありますか？`],
      [...makers.slice(0, 5).map((maker) => ({ id: `maker:${maker}`, label: maker })), { id: `maker:${ANY_MAKER}`, label: ANY_MAKER }],
    );
  }
  return result(state, lead);
}

function result(state: ClerkState, lead: string[]): ClerkReply {
  const found = pool(state).slice(0, 3);
  if (found.length === 0) return sorry(state, lead);
  const label = labelOf(state);
  const basis = state.vehicle ? `${label}の適合車種に記載あり` : `${state.code} 互換`;
  return {
    state: { ...state, step: "result" },
    messages: [...lead, `${label}に合うものから、こちらをおすすめします。`, ...(state.vehicle ? [CHECK_NOTE] : [])],
    options: [RESTART],
    picks: found.map((product) => toPick(product, product.catch ? `${basis}。${product.catch}` : basis)),
    placeholder: null,
  };
}

/** 入力された車種名・型式から車種を探す。型式で見つかったときは、型式も一緒に返す。 */
function findVehicle(text: string): string | null {
  const needle = normalize(text);
  if (needle.length < 2) return null;
  const vehicles = listVehicles();
  const byName = vehicles.find((vehicle) => normalize(vehicle.key) === needle);
  if (byName) return `vehicle:${byName.key}`;
  for (const vehicle of vehicles) {
    const code = vehicle.codes.find((c) => normalize(c) === needle);
    if (code) return `vehicle:${vehicle.key}|${code}`;
  }
  // 文の中に車種名が入っている場合（長い名前を優先）と、名前の一部だけを入力した場合
  const inText = vehicles.filter((vehicle) => normalize(vehicle.key).length >= 3 && needle.includes(normalize(vehicle.key)));
  if (inText.length > 0) return `vehicle:${inText.sort((a, b) => b.key.length - a.key.length)[0].key}`;
  const partial = vehicles.find((vehicle) => normalize(vehicle.key).includes(needle));
  return partial ? `vehicle:${partial.key}` : null;
}

/** 文字入力を、いまの場面の選択肢に読み替える。読み取れなければ null。 */
function interpret(state: ClerkState, text: string): string | null {
  const needle = normalize(text);
  const dontKnow = /分から|わから|不明/.test(text);
  if (state.step === "need") {
    if (/^(\d{1,2}N|[A-Z]{2,5})\d[A-Z0-9.]*$/.test(needle)) return `code:${text.trim()}`;
    if (/型番|品番/.test(text)) return "code";
    if (/かから|かかり|始動|セル|上がり|あがり/.test(text)) return "symptom";
    if (/バッテリ|交換|替え|換え/.test(text)) return "replace";
    return null;
  }
  if (state.step === "vehicle") return findVehicle(text) ?? (dontKnow ? "unknown" : null);
  if (state.step === "vcode") {
    const code = (getVehicle(state.vehicle ?? "")?.codes ?? []).find((c) => normalize(c) === needle);
    return code ? `vcode:${code}` : dontKnow ? "unknown" : null;
  }
  if (state.step === "code" || state.step === "battery") return dontKnow ? "unknown" : `code:${text.trim()}`;
  return null;
}

const HINTS: Partial<Record<ClerkState["step"], string>> = {
  need: "いまご案内できるのはバイクのバッテリーです。下の選択肢から選んでください。",
  vehicle: "その車種は見つかりませんでした。別の書き方で入力するか、「分からない」を選んでください。",
  vcode: "その型式は見つかりませんでした。下の選択肢から選んでください。",
};

export function reply(state: ClerkState, input: { optionId?: string; text?: string }, registered: VehicleRef | null): ClerkReply {
  const choice = input.optionId ?? (input.text ? interpret(state, input.text) : null);

  if (choice === "restart") return start();
  if (choice === "code") return askCode(state, []);

  if (!choice) {
    const hint = HINTS[state.step] ?? "下の選択肢から選んでください。";
    if (state.step === "need") return { ...start(), messages: [hint] };
    if (state.step === "vehicle") return { ...askVehicle(state, registered, []), messages: [hint] };
    if (state.step === "vcode") return { ...askVehicleCode(state, getVehicle(state.vehicle ?? "")?.codes ?? [], []), messages: [hint] };
    return ask(state, [hint], [RESTART]);
  }

  if (choice.startsWith("code:")) {
    const code = choice.slice(5).trim().toUpperCase();
    const keepVehicle = state.step === "battery";
    const base = keepVehicle ? state : { ...INITIAL, need: "replace" as const };
    return next({ ...base, code, maker: null }, [`${code} ですね。`]);
  }

  switch (state.step) {
    case "need":
      if (choice === "symptom") return askSymptom({ ...INITIAL, need: "symptom" });
      return askVehicle({ ...INITIAL, need: "replace" }, registered, ["バッテリーの交換ですね。"]);

    case "symptom":
      return askVehicle(state, registered, [
        choice === "none" ? "バッテリー以外が原因のこともあります。念のため、合うバッテリーをご案内します。" : "バッテリーの替えどきのサインです。合うものをご案内します。",
      ]);

    case "vehicle": {
      if (choice === "unknown") return askCode(state, ["車種が分からない場合は、型番から探せます。"]);
      const [model, code] = choice.replace(/^vehicle:/, "").split("|");
      if (!getVehicle(model)) return { ...askVehicle(state, registered, []), messages: [HINTS.vehicle!] };
      const chosen = { ...state, vehicle: model, vcode: code ?? null, code: null, maker: null };
      return next(chosen, [`${labelOf(chosen)}ですね。`]);
    }

    case "vcode": {
      const vcode = choice === "unknown" ? UNKNOWN : choice.replace(/^vcode:/, "");
      return next({ ...state, vcode }, choice === "unknown" ? [] : [`${vcode} ですね。`]);
    }

    case "battery":
      return next({ ...state, code: UNKNOWN }, []);

    case "code":
      return askVehicle({ ...INITIAL, need: "replace" }, registered, ["型番が分からないときは、車種から探せます。"]);

    case "maker": {
      const maker = choice.replace(/^maker:/, "");
      return result({ ...state, maker: maker === ANY_MAKER ? null : maker }, []);
    }

    default:
      return start();
  }
}
