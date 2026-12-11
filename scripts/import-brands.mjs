// 取得済みのファイルから、ブランドの紹介文（1行）を取り出す。APIは呼ばない。
//   node scripts/import-brands.mjs <取得したファイル> [<取得したファイル> ...]
// 元データの maker.facet は「ブランド名||番号||区分||紹介文」の形。使うのは名前と紹介文だけ。
import { readFile, writeFile } from "node:fs/promises";

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("使い方: node scripts/import-brands.mjs <取得したファイル> [...]");
  process.exit(1);
}

const brands = {};
for (const file of files) {
  const input = JSON.parse(await readFile(file, "utf8"));
  const hits = input.hits ?? Object.values(input.categories ?? {}).flat();
  for (const hit of hits) {
    const [name, , , description = ""] = String(hit?.maker?.facet ?? "").split("||");
    if (name && !(name in brands)) brands[name] = description.trim();
  }
}

const sorted = Object.fromEntries(Object.entries(brands).sort(([a], [b]) => a.localeCompare(b, "ja")));
await writeFile(new URL("../data/brands.json", import.meta.url), JSON.stringify({ meta: { source: "cj-search-api" }, brands: sorted }, null, 1), "utf8");
const withText = Object.values(sorted).filter(Boolean).length;
console.log(`ブランド ${Object.keys(sorted).length}件（紹介文あり ${withText}件）を保存しました: data/brands.json`);
