// CJの品番から、パーツダイレクトのモール店の商品URLを作る。
// 楽天・Yahooは、出品されている商品なら品番がそのまま商品コードになっている。
// ただし全商品が出品されているわけではない。2026-12-11 に9点を抜き取りで開いたところ、
// 楽天は5点が商品ページ、3点（台湾ユアサ、古河電池、UPLUSの直送品）がエラーページだった。
// 本番では各モールの出品データと突き合わせて、ページのある商品にだけリンクを出すこと。
// AmazonはASINが必要なので、対応表ができるまでリンクを出さない。

export type MallLink = { mall: "rakuten" | "yahoo" | "amazon"; label: string; href: string | null };

export function mallLinks(productId: string): MallLink[] {
  const id = encodeURIComponent(productId);
  return [
    { mall: "rakuten", label: "楽天で見る", href: `https://item.rakuten.co.jp/partsdirect/${id}/` },
    { mall: "yahoo", label: "Yahoo!で見る", href: `https://store.shopping.yahoo.co.jp/partsdirect/${id}.html` },
    { mall: "amazon", label: "Amazon（準備中）", href: null },
  ];
}
