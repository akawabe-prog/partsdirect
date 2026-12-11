// CJの商品検索APIから、バイクのバッテリーカテゴリを取得して data/products.json に保存します。
// 価格は取得しません（取得する項目を FIELDS で限定しています）。
//
// 2026-12-11 時点では、このAPIは許可された接続元以外からの呼び出しを 403 で拒否します。
// CJの開発担当から接続の許可、または別の取得方法の案内を受けてから実行してください。
// 接続先や鍵が指定された場合は、環境変数で渡します（コードには書きません）。
//   CJ_SEARCH_ENDPOINT … 接続先URL
//   CJ_SEARCH_HEADERS  … 追加ヘッダーのJSON（例: {"X-Api-Key":"..."}）

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { normalize } from "./normalize.mjs";

const ENDPOINT = process.env.CJ_SEARCH_ENDPOINT ?? "https://api-a.customjapan.net/1/indexes/*/queries";
const EXTRA_HEADERS = process.env.CJ_SEARCH_HEADERS ? JSON.parse(process.env.CJ_SEARCH_HEADERS) : {};
const FILTER = 'category.tree.lvl0:"moto" AND category.tree.lvl1:"moto > battery"';
const FIELDS = ["id", "name", "category", "maker", "fit", "catch", "jan", "status", "isNotForSale"];
const PER_PAGE = 100;
const WAIT_MS = 1200;
const OUT = fileURLToPath(new URL("../data/products.json", import.meta.url));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(page) {
  const body = {
    requests: [
      {
        indexName: "item",
        params: {
          filters: FILTER,
          facetFilters: ["scm.target:-B"],
          query: "",
          page,
          hitsPerPage: PER_PAGE,
          attributesToHighlight: [],
          attributesToRetrieve: FIELDS,
        },
      },
    ],
  };
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...EXTRA_HEADERS },
    body: JSON.stringify(body),
  });
  if (res.status === 403) {
    throw new Error("APIがこの接続元を許可していません（403）。CJの開発担当に接続方法を確認してください。");
  }
  if (!res.ok) throw new Error(`APIエラー: ${res.status}`);
  return (await res.json()).results[0];
}

const items = [];
let page = 0;
let pages = 1;
while (page < pages) {
  const result = await fetchPage(page);
  pages = result.nbPages;
  items.push(...result.hits.filter((hit) => !hit.isNotForSale).map(normalize).filter(Boolean));
  console.log(`${page + 1}/${pages} ページ取得（累計 ${items.length} 点）`);
  page += 1;
  if (page < pages) await sleep(WAIT_MS);
}

const data = {
  meta: { source: "cj-search-api", note: "", category: ["バイク", "バッテリー"], fetchedAt: new Date().toISOString() },
  items,
};
await writeFile(OUT, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(`保存しました: ${OUT}（${items.length} 点）`);
