import type { Metadata } from "next";

// サイトのURLと、検索エンジンに載せるかどうかの切り替え。
// 本番のドメインが決まったら、環境変数 SITE_URL に入れる（例：SITE_URL=https://www.example.jp）。
// SITE_URL が未設定のあいだは公開前とみなし、全ページを検索エンジンに載せない設定で出力する。
const configured = process.env.SITE_URL?.trim().replace(/\/+$/, "") || null;

export const SITE_URL = configured ?? "http://localhost:3000";
export const INDEXABLE = configured !== null;
export const SITE_NAME = "パーツダイレクト";
export const SITE_TITLE = "パーツダイレクト｜バイクのパーツ・用品を車種から探せる";
export const SITE_DESCRIPTION = "DIYなバイク乗りを応援。車種に合うパーツと用品を、選び方や交換の手順と一緒に確かめて、いつものモールで買えます。";

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

type PageMeta = {
  /** ページ名。省くとサイトのタイトルになる（トップ用）。 */
  title?: string;
  description?: string;
  /** 正規URLにするパス（クエリを含めてよい）。 */
  path: string;
  /** SNSで共有されたときの画像。 */
  image?: string;
  /** 検索結果や絞り込みの組み合わせなど、検索エンジンに載せないページは false。 */
  index?: boolean;
};

/** ページのタイトル・説明文・正規URL・共有用の情報をまとめて作る。 */
export function pageMeta({ title, description, path, image, index = true }: PageMeta): Metadata {
  const meta: Metadata = {
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "ja_JP",
      url: path,
      title: title ? `${title}｜${SITE_NAME}` : SITE_TITLE,
      description: description ?? SITE_DESCRIPTION,
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary" },
  };
  if (title) meta.title = title;
  if (description) meta.description = description;
  // 載せないページには正規URLを付けない（「載せない」と「これが正規」が同時に出ないように）。
  if (index) meta.alternates = { canonical: path };
  else meta.robots = { index: false, follow: true };
  return meta;
}

type Crumb = { name: string; path?: string };

/** パンくずの構造化データ。最後の項目（いまのページ）は path を省く。 */
export function breadcrumbLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "トップ", path: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

/** 運営会社の構造化データ。内容は各モール店の会社概要ページに載っているもの。 */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "株式会社パーツダイレクト",
    alternateName: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/logo.png"),
    address: { "@type": "PostalAddress", postalCode: "581-0042", addressRegion: "大阪府", addressLocality: "八尾市", streetAddress: "南木の本二丁目15番地", addressCountry: "JP" },
    parentOrganization: { "@type": "Organization", name: "株式会社カスタムジャパン" },
    sameAs: ["https://www.rakuten.co.jp/partsdirect/", "https://store.shopping.yahoo.co.jp/partsdirect/"],
  };
}

/** サイトの構造化データ。サイト内検索のURLの形も伝える。 */
export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: "ja",
    potentialAction: { "@type": "SearchAction", target: `${absoluteUrl("/search")}?q={search_term_string}`, "query-input": "required name=search_term_string" },
  };
}
