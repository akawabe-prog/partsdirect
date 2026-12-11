import ShowMore from "@/components/ShowMore";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import Placeholder from "@/components/Placeholder";
import ProductCard from "@/components/ProductCard";
import ShowcaseCard from "@/components/ShowcaseCard";
import { brandHref, FEATURED_BRANDS, getBrand } from "@/lib/brands";
import { relatedFeatures } from "@/lib/features";
import { itemImage } from "@/lib/images";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";

type Props = { params: Promise<{ brand: string }> };

const MAX_BATTERIES = 8;

function findBrand(param: string) {
  // 日本語や空白を含むブランド名は、URLの中では符号化されている。
  let name = param;
  try {
    name = decodeURIComponent(param);
  } catch {
    // 符号化されていない文字列は、そのまま使う。
  }
  return getBrand(name);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = findBrand((await params).brand);
  if (!brand) return {};
  const shelves = [...brand.shelves.map((shelf) => shelf.name), ...(brand.batteries.length > 0 ? ["バッテリー"] : [])];
  return pageMeta({
    title: `${brand.name}のバイク用品・パーツ`,
    description: `${brand.description ? `${brand.description}。` : ""}${brand.name}の${shelves.slice(0, 4).join("、")}を掲載しています。`,
    path: brandHref(brand.name),
    image: itemImage(brand.imageId, "l"),
  });
}

/** ブランドのページ。そのブランドの商品を、売り場ごとに並べる。 */
export default async function BrandPage({ params }: Props) {
  const brand = findBrand((await params).brand);
  if (!brand) notFound();

  const prefs = await getPrefs("browse");
  const related = FEATURED_BRANDS.filter((name) => name !== brand.name && getBrand(name));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "ブランドから探す", path: "/b" }, { name: brand.name }])} />
      <Header prefs={prefs} />
      <main className="container main">
        <section className="banner banner-tall">
          <Placeholder label={`${brand.name}の写真・動画`} className="cover" ratio="auto" />
          <div className="banner-panel">
            <p className="crumb">
              <Link href="/">トップ</Link>　›　<Link href="/b">ブランドから探す</Link>　›　{brand.name}
            </p>
            <h1 className="page-title">{brand.name}</h1>
            {brand.description && <p>{brand.description}</p>}
            <p className="note">掲載 {brand.count}点</p>
          </div>
        </section>

        {brand.shelves.map((shelf) => (
          <section key={shelf.slug} className="section">
            <div className="section-head">
              <div>
                <p className="eyebrow en">ITEMS</p>
                <h2 className="section-title">{shelf.name}</h2>
              </div>
              <Link href={`/c/${shelf.slug}`} className="more">
                {shelf.name}の売り場へ
              </Link>
            </div>
            <ShowMore kind="cards" total={shelf.items.length}>
            <div className="grid">
              {shelf.items.map((item) => (
                <ShowcaseCard key={item.id} item={item} />
              ))}
            </div>
            </ShowMore>
          </section>
        ))}

        {brand.batteries.length > 0 && (
          <section className="section">
            <div className="section-head">
              <div>
                <p className="eyebrow en">ITEMS</p>
                <h2 className="section-title">バッテリー</h2>
              </div>
              <Link href={`/c/battery?maker=${encodeURIComponent(brand.name)}`} className="more">
                {brand.batteries.length}点をすべて見る
              </Link>
            </div>
            <ShowMore kind="cards" total={Math.min(brand.batteries.length, MAX_BATTERIES)}>
            <div className="grid">
              {brand.batteries.slice(0, MAX_BATTERIES).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            </ShowMore>
          </section>
        )}

        <p className="note">バッテリー以外の売り場は、代表的な商品だけを掲載しています。価格と在庫は各モールでご確認ください。</p>

        <RelatedFeatures features={relatedFeatures({ brand: brand.name })} title={`${brand.name}が出てくる特集`} />

        <section className="section">
          <div>
            <p className="eyebrow en">BRANDS</p>
            <h2 className="section-title">ほかのブランド</h2>
          </div>
          <div className="chips">
            {related.map((name) => (
              <Link key={name} href={brandHref(name)} className="chip brand">
                {name}
              </Link>
            ))}
            <Link href="/b" className="chip primary">
              ブランドの一覧
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
