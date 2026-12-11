# パーツダイレクト サイト（開発中）

バイクのパーツと用品を車種から探し、楽天市場・Yahoo!ショッピングの商品ページへ送るサイトです。Next.js（App Router）で作っています。カートと決済は持ちません。

## 動かし方

```bash
npm install
npm run dev
```

http://localhost:3000 で開きます。

## 公開するとき

環境変数 `SITE_URL` に本番のドメインを入れます（例：`SITE_URL=https://www.example.jp`）。
未設定のあいだは公開前とみなし、全ページを検索エンジンに載せない設定で出力します（`lib/site.ts`）。

## 商品データ

| ファイル | 中身 |
|---|---|
| `data/products.json` | バイク用バッテリーの売り場の全商品 |
| `data/showcase.json` | ほかの12の売り場の代表的な商品 |
| `data/brands.json` | ブランドの1行の紹介文 |

- どれもCJの商品検索APIから取得したものです。価格は含みません。商品写真は保存せず、CJの画像配信を参照します。
- 取り込みは `scripts/` の `import-products.mjs`、`import-showcase.mjs`、`import-brands.mjs` で行います。
- CJのAPIは、CJ側で許可された接続元からしか呼べません。取得には、ICT部門とCJの開発担当の了承が必要です。

## まだ仮のもの

- 写真・動画（灰色の枠）、特集と乗り方ページの文章、会社概要の設立年月
- モール店にページがない商品へのリンク（各モールの出品データとの照合が必要）
- Amazonへのリンク（ASINの対応表が必要）
