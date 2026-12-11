import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import ProductImage from "@/components/ProductImage";
import { brandHref, FEATURED_BRANDS, listBrands } from "@/lib/brands";
import { itemImage } from "@/lib/images";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "ブランドから探す",
  description: "SHAD、TIMSUN、モトボワットBB、バッテリーマンなど、取り扱いブランドの一覧です。ブランドごとに商品をまとめて見られます。",
  path: "/b",
});

export default async function BrandIndexPage() {
  const prefs = await getPrefs("browse");
  const brands = listBrands();
  const featured = brands.filter((brand) => FEATURED_BRANDS.includes(brand.name));
  const others = brands.filter((brand) => !FEATURED_BRANDS.includes(brand.name));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "ブランドから探す" }])} />
      <Header prefs={prefs} />
      <main className="container main">
        <section className="section">
          <p className="crumb">
            <Link href="/">トップ</Link>　›　ブランドから探す
          </p>
          <h1 className="page-title">ブランドから探す</h1>
          <p className="note">いま掲載している商品のブランドです（{brands.length}ブランド）。</p>
        </section>

        <section className="section">
          <div>
            <p className="eyebrow en">OUR BRANDS</p>
            <h2 className="section-title">自社ブランド・正規取り扱いブランド</h2>
          </div>
          <div className="grid tiles">
            {featured.map((brand) => (
              <Link key={brand.name} href={brandHref(brand.name)} className="card tile">
                <span className="tile-photo">
                  <ProductImage src={itemImage(brand.imageId)} alt="" />
                </span>
                <span className="tile-body">
                  <strong>{brand.name}</strong>
                  <span>{brand.description || `掲載 ${brand.count}点`}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div>
            <p className="eyebrow en">ALL BRANDS</p>
            <h2 className="section-title">そのほかのブランド</h2>
          </div>
          <div className="chips">
            {others.map((brand) => (
              <Link key={brand.name} href={brandHref(brand.name)} className="chip">
                {brand.name}
                <span className="chip-count">{brand.count}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
