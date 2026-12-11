// 店員ガイドの、画面とサーバーで共通の型と最初の問いかけ。
// 画面側（ClerkChat）はこのファイルだけを読む。商品データを読む処理は lib/clerk.ts に分けてある。

export type ClerkStep = "need" | "symptom" | "vehicle" | "vcode" | "code" | "battery" | "maker" | "result";

export type ClerkState = {
  step: ClerkStep;
  need: "symptom" | "replace" | null;
  /** 車種名。 */
  vehicle: string | null;
  /** 車種の型式。「分からない」を選んだときは UNKNOWN。 */
  vcode: string | null;
  /** バッテリーの型番。「分からない」を選んだときは UNKNOWN。 */
  code: string | null;
  maker: string | null;
};

export type ClerkOption = { id: string; label: string };

export type ClerkPick = { id: string; name: string; maker: string; featured: boolean; reason: string };

export type ClerkReply = {
  state: ClerkState;
  /** 店員の返事（複数の吹き出し）。 */
  messages: string[];
  /** 次に選べる選択肢。 */
  options: ClerkOption[];
  /** おすすめする商品（結果のときだけ）。 */
  picks: ClerkPick[];
  /** 文字入力の例。入力を受け付けない場面では null。 */
  placeholder: string | null;
};

export const UNKNOWN = "?";
export const INITIAL: ClerkState = { step: "need", need: null, vehicle: null, vcode: null, code: null, maker: null };

export function start(): ClerkReply {
  return {
    state: INITIAL,
    messages: ["こんにちは。今日はどんなご用ですか？"],
    options: [
      { id: "symptom", label: "エンジンがかかりにくい" },
      { id: "replace", label: "バッテリーを替えたい" },
      { id: "code", label: "型番で探したい" },
    ],
    picks: [],
    placeholder: "例：最近、朝エンジンがかかりにくい",
  };
}
