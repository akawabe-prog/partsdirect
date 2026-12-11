import data from "@/data/products.json";
import { itemImage } from "./images";

export { IMAGE_BASE } from "./images";

export type Fit = { model: string; codes: string[]; note?: string };

export type Product = {
  id: string;
  name: string;
  maker: string;
  type: string;
  catch: string;
  jan: string;
  fit: Fit[];
  status: string;
  nameComplete: boolean;
};

export type Vehicle = { key: string; model: string; codes: string[]; count: number };

/** 探す対象の車種。型式は分かるときだけ入る。 */
export type VehicleRef = { model: string; code: string | null };

/** match：データ上、その車種に合う型番が1種類に決まる。check：年式や仕様で型番が分かれるので、現物の確認が要る。 */
export type FitLevel = "match" | "check";

export type BatteryGroup = { code: string; products: Product[] };

export type FitInfo = {
  /** 適合するバッテリー（主力ブランドが先頭）。 */
  batteries: Product[];
  /** 互換の型番ごとのまとまり（点数の多い順）。 */
  groups: BatteryGroup[];
  /** 型番が1種類に決まらないとき true。 */
  ambiguous: boolean;
  /** 型式での絞り込みが効いたかどうか。型式の記載がある商品が1点もなければ false。 */
  codeApplied: boolean;
};

export const meta = data.meta;
export const products = data.items as unknown as Product[];

// 紹介ページを持つ「主力」のブランド。売上データが入ったら、売上上位の商品も加える。
const FEATURED_MAKERS = new Set(["バッテリーマン", "ProSelect"]);
// このカテゴリには充電器や取付部品も入っている。車種への適合を案内するのはバッテリー本体だけ。
const BATTERY_TYPES = new Set(["密閉型MFバッテリー", "開放型バッテリー", "リチウムイオンバッテリー"]);
// 一番多い型番が、型番の分かる商品のこの割合以上を占めれば「1種類に決まる」とみなす（目安の値）。
const SINGLE_CODE_SHARE = 0.85;

const byId = new Map(products.map((product) => [product.id, product]));

export function isFeatured(product: Product): boolean {
  return FEATURED_MAKERS.has(product.maker);
}

export function isBattery(product: Product): boolean {
  return BATTERY_TYPES.has(product.type);
}

export function getProduct(id: string): Product | undefined {
  return byId.get(id);
}

export function imageUrl(product: Product, size: "s" | "l" = "s"): string {
  return itemImage(product.id, size);
}

const COMPAT = /[(（]([^()（）]*?)\s*互換[)）]/;
// 標準の型番（YTX4L-BS、6N4-2A-7 など）。デイトナの「DYTZ10S」は先頭のDを外して読む。
const STANDARD_CODE = /(?<![A-Z0-9])D?(Y[A-Z]{1,3}\d{1,2}[A-Z]{0,2}(?:-[A-Z0-9]{1,3}){0,2}|\d{1,2}N\d{1,2}(?:\.\d)?[A-Z]?(?:-[A-Z0-9]{1,3}){0,3})(?![A-Z0-9])/g;
const codeCache = new Map<string, string[]>();

/**
 * 商品名から、互換のバッテリー型番を取り出す。
 * 「(YTX4L-BS、FTH4L-BS 互換)」の書き方を優先し、なければ商品名に含まれる標準の型番を使う。
 */
export function compatCodes(product: Product): string[] {
  const cached = codeCache.get(product.id);
  if (cached) return cached;
  const m = product.name.match(COMPAT);
  const codes = m
    ? m[1]
        .split(/[、,／/]/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    : [...product.name.toUpperCase().matchAll(STANDARD_CODE)].map((match) => match[1]);
  const unique = [...new Set(codes)];
  codeCache.set(product.id, unique);
  return unique;
}

let vehicleCache: Vehicle[] | null = null;

/** バッテリーの適合情報に出てくる車種の一覧（適合商品の多い順）。 */
export function listVehicles(): Vehicle[] {
  if (vehicleCache) return vehicleCache;
  const map = new Map<string, Vehicle>();
  for (const product of products) {
    if (!isBattery(product)) continue;
    for (const fit of product.fit) {
      const current = map.get(fit.model) ?? { key: fit.model, model: fit.model, codes: [], count: 0 };
      current.count += 1;
      for (const code of fit.codes) if (!current.codes.includes(code)) current.codes.push(code);
      map.set(fit.model, current);
    }
  }
  vehicleCache = [...map.values()].sort((a, b) => b.count - a.count || a.model.localeCompare(b.model, "ja"));
  return vehicleCache;
}

export function getVehicle(model: string): Vehicle | undefined {
  return listVehicles().find((vehicle) => vehicle.key === model);
}

const plain = (value: string) => value.toUpperCase().replace(/[\s\-‐－ー_・]/g, "");

/** 車種名か型式で車種を探す（適合商品の多い順）。 */
export function searchVehicles(query: string, limit: number): Vehicle[] {
  const needle = plain(query);
  const all = listVehicles();
  if (!needle) return all.slice(0, limit);
  return all.filter((v) => plain(v.key).includes(needle) || v.codes.some((code) => plain(code).includes(needle))).slice(0, limit);
}

export function vehicleLabel(ref: VehicleRef): string {
  return ref.code ? `${ref.model}（${ref.code}）` : ref.model;
}

type Relation = "yes" | "unknown" | "no";

function relation(product: Product, ref: VehicleRef): Relation {
  const entry = product.fit.find((fit) => fit.model === ref.model);
  if (!entry) return "no";
  if (!ref.code) return "yes";
  if (entry.codes.length === 0) return "unknown";
  return entry.codes.includes(ref.code) ? "yes" : "no";
}

const featuredFirst = (list: Product[]) => [...list].sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)));

/**
 * バッテリーを互換の型番ごとにまとめる。
 * 一番多い型番から順に取り、どの商品も1つのまとまりにだけ入れる。型番を読み取れない商品は入らない。
 */
export function batteryGroups(list: Product[]): BatteryGroup[] {
  const groups: BatteryGroup[] = [];
  let rest = list.filter((product) => compatCodes(product).length > 0);
  while (rest.length > 0) {
    const counts = new Map<string, number>();
    for (const product of rest) for (const code of compatCodes(product)) counts.set(code, (counts.get(code) ?? 0) + 1);
    const [code] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    groups.push({ code, products: rest.filter((product) => compatCodes(product).includes(code)) });
    rest = rest.filter((product) => !compatCodes(product).includes(code));
  }
  return groups;
}

const fitCache = new Map<string, FitInfo>();

/** その車種に適合するバッテリーと、型番のまとまり。 */
export function fitInfo(ref: VehicleRef): FitInfo {
  const key = `${ref.model}\u0000${ref.code ?? ""}`;
  const cached = fitCache.get(key);
  if (cached) return cached;

  const batteries = products.filter(isBattery);
  const byModel = batteries.filter((product) => relation(product, { model: ref.model, code: null }) === "yes");
  const byCode = ref.code ? batteries.filter((product) => relation(product, ref) === "yes") : [];
  const codeApplied = byCode.length > 0;
  const list = featuredFirst(codeApplied ? byCode : byModel);
  const groups = batteryGroups(list);
  const coded = groups.reduce((sum, group) => sum + group.products.length, 0);
  const ambiguous = groups.length > 1 && groups[0].products.length / coded < SINGLE_CODE_SHARE;

  const info = { batteries: list, groups, ambiguous, codeApplied };
  fitCache.set(key, info);
  return info;
}

/** その商品が車種に合うかどうか。適合情報になければ null。 */
export function fitLevel(product: Product, ref: VehicleRef): FitLevel | null {
  const rel = relation(product, ref);
  if (rel === "no") return null;
  if (rel === "unknown") return "check";
  if (!isBattery(product)) return "match";
  return fitInfo(ref).ambiguous ? "check" : "match";
}

export function fitSummary(product: Product): string {
  if (product.fit.length === 0) return "適合情報なし";
  const first = product.fit[0].model;
  return product.fit.length > 1 ? `${first} ほか${product.fit.length - 1}車種` : first;
}

function countBy(pick: (product: Product) => string): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const product of products) map.set(pick(product), (map.get(pick(product)) ?? 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

export function listTypes(): { name: string; count: number }[] {
  return countBy((product) => product.type);
}

export function listMakers(): { name: string; count: number }[] {
  return countBy((product) => product.maker);
}
