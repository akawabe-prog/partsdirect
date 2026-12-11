// ほかのカテゴリの「代表的な商品」を取り込む。
//   node scripts/import-showcase.mjs <取得したファイル> [--dry-run]
// 入力は { categories: { tire: [APIの hit, ...], ... } } の形。価格など、使わない項目は取り込まない。
import { readFile, writeFile } from "node:fs/promises";
import { normalize } from "./normalize.mjs";

const [file, ...flags] = process.argv.slice(2);
if (!file) {
  console.error("使い方: node scripts/import-showcase.mjs <取得したファイル> [--dry-run]");
  process.exit(1);
}

const input = JSON.parse(await readFile(file, "utf8"));
const categories = {};
let total = 0;
for (const [key, hits] of Object.entries(input.categories ?? {})) {
  const seen = new Set();
  categories[key] = hits
    .filter((hit) => !hit.isNotForSale)
    .map(normalize)
    .filter((item) => item && !seen.has(item.id) && seen.add(item.id))
    // このページでは適合の判定をしないので、適合車種は持たない。
    .map(({ fit, nameComplete, ...rest }) => rest);
  total += categories[key].length;
  console.log(`${key}: ${categories[key].length}点`);
}

const out = { meta: { source: "cj-search-api", fetchedAt: input.fetchedAt ?? null, note: "各カテゴリの代表的な商品（全商品ではない）" }, categories };
if (flags.includes("--dry-run")) {
  console.log(`合計 ${total}点。--dry-run のため、保存はしていません。`);
} else {
  const target = new URL("../data/showcase.json", import.meta.url);
  await writeFile(target, JSON.stringify(out, null, 1), "utf8");
  console.log(`合計 ${total}点を保存しました: data/showcase.json`);
}
