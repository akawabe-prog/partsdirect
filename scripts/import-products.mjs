// 別の環境で取得した商品データを、このサイトの data/products.json に取り込みます。
//
// 使い方:
//   node scripts/import-products.mjs <取得したJSONファイル> [--out <出力先>] [--dry-run]
//
// 入力は次のどれでも構いません。
//   - CJの商品検索APIの応答そのもの（{ results: [{ hits: [...] }] }）、またはその配列
//   - hit の配列
//   - このサイトの形式（{ items: [...] }）
// 価格など、サイトで使わない項目は取り込みません。販売対象外（isNotForSale）の行は除きます。

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { collectHits, normalize } from "./normalize.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const outIndex = args.indexOf("--out");
const out = outIndex >= 0 ? args[outIndex + 1] : fileURLToPath(new URL("../data/products.json", import.meta.url));
const outValueIndex = outIndex >= 0 ? outIndex + 1 : -1;
const source = args.find((arg, index) => !arg.startsWith("--") && index !== outValueIndex);

if (!source) {
  console.error("取り込むJSONファイルを指定してください。例: node scripts/import-products.mjs ~/Downloads/cj-battery.json");
  process.exit(1);
}

const raw = JSON.parse(await readFile(source, "utf8"));
const hits = collectHits(raw);
const seen = new Set();
const items = [];
let skipped = 0;
for (const hit of hits) {
  const item = hit?.isNotForSale ? null : normalize(hit);
  if (!item || seen.has(item.id)) {
    skipped += 1;
    continue;
  }
  seen.add(item.id);
  items.push(item);
}

const withFit = items.filter((item) => item.fit.length > 0).length;
const makers = new Set(items.map((item) => item.maker)).size;
console.log(`読み込み ${hits.length} 件 → 取り込み ${items.length} 点（除外 ${skipped} 件）`);
console.log(`ブランド ${makers} 種、適合車種つき ${withFit} 点`);

if (items.length === 0) {
  console.error("取り込める商品がありませんでした。ファイルの形を確認してください。");
  process.exit(1);
}
if (dryRun) {
  console.log("--dry-run のため、保存はしていません。");
} else {
  const data = {
    meta: { source: "cj-search-api", note: `取り込み元: ${source}`, category: ["バイク", "バッテリー"], fetchedAt: new Date().toISOString() },
    items,
  };
  await writeFile(out, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`保存しました: ${out}`);
}
