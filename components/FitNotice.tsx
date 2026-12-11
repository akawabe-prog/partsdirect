import type { FitLevel } from "@/lib/products";

const CHECK_ICON = (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/**
 * 商品が登録中の車種に合うかどうかの表示。
 * match：合う型番が1種類に決まる。check：年式や仕様で型番が分かれるので、現物の型番を確かめてもらう。
 */
export default function FitNotice({ level, vehicle, codes }: { level: FitLevel | null; vehicle: string; codes: string[] }) {
  if (level === null) return <p className="fit-ng">{vehicle}は、この商品の適合車種に記載がありません。</p>;
  if (level === "match") {
    return (
      <p className="fit-ok">
        {CHECK_ICON}
        <span>
          {vehicle}の適合車種に記載があります
          <small>年式や仕様で異なる場合があります。いま付いているものの型番もご確認ください。</small>
        </span>
      </p>
    );
  }
  return (
    <p className="fit-check">
      <span>
        {vehicle}は、年式や仕様で合う型番が分かれます
        <small>{codes.length > 0 ? `いま付いているバッテリーが ${codes.join("、")} なら、この商品が合います。` : "いま付いているバッテリーの型番をご確認ください。"}</small>
      </span>
    </p>
  );
}
