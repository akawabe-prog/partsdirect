import data from "@/data/showcase.json";
import type { Group, Section } from "./catalog";

// バッテリー以外の売り場に並べる「代表的な商品」。各カテゴリ12点までで、全商品ではない。
// 適合の判定はしない（適合車種のデータを持っていない）。

export type ShowcaseItem = { id: string; name: string; maker: string; type: string; catch: string; jan: string; status: string };

const all = data.categories as unknown as Record<string, ShowcaseItem[]>;

// 個人のお客さまに身近な商品を先頭に出す。元の並びは業務用の大容量品などが先に来るため。
const LEAD: Record<string, string[]> = {
  tire: ["13922158", "29285747", "DUN305513"],
  oil: ["29074075", "OIL019", "OIL025"],
  brake: ["PF351", "10004647"],
  handle: ["013010051", "MRN02", "HLH007RS"],
  muffler: ["075010040", "013010492"],
  box: ["29044382", "27799925", "17681513"],
  security: ["27294147", "TORUNA01", "BCM03"],
  helmet: ["041800007", "079122011", "049008490"],
  apparel: ["26354293", "28182238", "28035312"],
  gadget: ["28002239", "D79351", "29200245"],
  wash: ["29044375", "TOOL521", "AIBI03"],
  vehicle: ["27882603"],
};

export function showcaseItems(key: string): ShowcaseItem[] {
  const items = all[key] ?? [];
  const lead = LEAD[key] ?? [];
  const rank = (item: ShowcaseItem) => (lead.includes(item.id) ? lead.indexOf(item.id) : lead.length);
  return [...items].sort((a, b) => rank(a) - rank(b));
}

export function showcaseLead(key: string): ShowcaseItem | undefined {
  return showcaseItems(key)[0];
}

/** そのカテゴリに並んでいるブランド名（先頭から数件）。 */
export function showcaseMakers(key: string, limit: number): string[] {
  return [...new Set(showcaseItems(key).map((item) => item.maker))].slice(0, limit);
}

/** 検索結果に出すページ名。いま載せているのはバイク用の商品なので、車両以外は「バイク用」を付ける。 */
export function sectionTitle(group: Group, section: Section): string {
  return group.slug === "mobility" ? section.name : `バイク用${section.name}`;
}
