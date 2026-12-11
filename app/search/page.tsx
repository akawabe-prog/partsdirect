import ShowMore from "@/components/ShowMore";
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import ShowcaseCard from "@/components/ShowcaseCard";
import { brandHref, listBrands } from "@/lib/brands";
import { GROUPS } from "@/lib/catalog";
import { getPrefs } from "@/lib/prefs";
import { compatCodes, products, searchVehicles } from "@/lib/products";
import { showcaseItems } from "@/lib/showcase";
import { pageMeta } from "@/lib/site";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const MAX_QUERY = 60;
const MAX_ITEMS = 12;
const MAX_BATTERIES = 8;
const MAX_VEHICLES = 6;

export const metadata: Metadata = pageMeta({ title: "検索", path: "/search", index: false });

/** サイト内検索。売り場、ブランド、車種、商品をまとめて探す。 */
export default async function SearchPage({ searchParams }: Props) {
  const prefs = await getPrefs("fast");
  const raw = (await searchParams).q;
  const q = ((Array.isArray(raw) ? raw[0] : raw) ?? "").trim().slice(0, MAX_QUERY);
  const needle = q.toLowerCase();
  const has = (...values: string[]) => values.some((value) => value.toLowerCase().includes(needle));

  // バッテリー以外の売り場と、そこに並んでいる代表的な商品
  const shelves = GROUPS.flatMap((group) => group.sections.filter((section) => section.slug && section.slug !== "battery")).map((section) => ({
    section,
    items: showcaseItems(section.slug ?? ""),
  }));
  // 売り場の名前が当てはまるときは、その売り場の商品をすべて出す（例：「タイヤ」→ タイヤ・チューブの商品）。
  const items = q
    ? shelves.flatMap(({ section, items: list }) =>
        list.filter((item) => has(section.name) || has(item.name, item.maker, item.type)).map((item) => ({ item, section })),
      )
    : [];
  const batteries = q
    ? products.filter((p) => has(p.name, p.maker, p.type, ...compatCodes(p), ...p.fit.flatMap((fit) => [fit.model, ...fit.codes])))
    : [];
  // 売り場は、名前か、並んでいる商品の種類が当てはまれば出す（例：「リアボックス」→ ボックス・バッグ・カゴ）。
  const sections = q
    ? [
        ...shelves.filter(({ section, items: list }) => has(section.name) || list.some((item) => has(item.type))).map(({ section }) => section),
        ...(has("バッテリー", "battery") || batteries.length > 0 ? [{ name: "バッテリー", slug: "battery" }] : []),
      ]
    : [];
  const brands = q ? listBrands().filter((brand) => has(brand.name)) : [];
  const vehicles = q ? searchVehicles(q, MAX_VEHICLES) : [];
  const nothing = sections.length + brands.length + vehicles.length + items.length + batteries.length === 0;

  return (
    <div className={`page ${prefs.mode}`}>
      <Header prefs={prefs} />
      <main className="container main">
        <section className="section">
          <p className="crumb">
            <Link href="/">トップ</Link>　›　検索
          </p>
          <h1 className="page-title">{q ? `「${q}」の検索結果` : "検索"}</h1>
          <form action="/search" className="search" role="search" style={{ flex: "none", maxWidth: 560 }}>
            <label className="vh" htmlFor="search-q">
              商品名・型番・車種名・ブランド名で探す
            </label>
            <input id="search-q" name="q" type="search" defaultValue={q} placeholder="商品名・型番・車種名・ブランド名" />
            <button type="submit">探す</button>
          </form>
          {!q && (
            <div className="chips">
              {["タイヤ", "ヘルメット", "リアボックス", "YTX7A-BS", "SHAD"].map((word) => (
                <Link key={word} href={`/search?q=${encodeURIComponent(word)}`} className="chip">
                  {word}
                </Link>
              ))}
            </div>
          )}
          {q && nothing && <p>当てはまるものが見つかりませんでした。別の言葉でお試しください。</p>}
          <p className="note">バッテリーは全商品、そのほかの売り場は代表的な商品が検索の対象です。</p>
        </section>

        {(sections.length > 0 || brands.length > 0 || vehicles.length > 0) && (
          <section className="card search-links">
            {sections.length > 0 && (
              <div>
                <h2>売り場</h2>
                <div className="chips">
                  {sections.map((section) => (
                    <Link key={section.slug} href={section.slug === "battery" ? `/c/battery?q=${encodeURIComponent(q)}` : `/c/${section.slug}`} className="chip">
                      {section.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {brands.length > 0 && (
              <div>
                <h2>ブランド</h2>
                <div className="chips">
                  {brands.map((brand) => (
                    <Link key={brand.name} href={brandHref(brand.name)} className="chip brand">
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {vehicles.length > 0 && (
              <div>
                <h2>車種</h2>
                <div className="chips">
                  {vehicles.map((vehicle) => (
                    <Link key={vehicle.key} href={`/v/${encodeURIComponent(vehicle.key)}`} className="chip">
                      {vehicle.key}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {items.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2 className="section-title">商品</h2>
              <p className="note">
                {items.length}点{items.length > MAX_ITEMS ? `（先頭の${MAX_ITEMS}点を表示）` : ""}
              </p>
            </div>
            <ShowMore kind="cards" total={Math.min(items.length, MAX_ITEMS)}>
            <div className="grid">
              {items.slice(0, MAX_ITEMS).map(({ item, section }) => (
                <ShowcaseCard key={`${section.slug}-${item.id}`} item={item} badge={section.name} />
              ))}
            </div>
            </ShowMore>
          </section>
        )}

        {batteries.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2 className="section-title">バッテリーの売り場の商品</h2>
              <Link href={`/c/battery?q=${encodeURIComponent(q)}#list`} className="more">
                {batteries.length}点をすべて見る
              </Link>
            </div>
            <ShowMore kind="cards" total={Math.min(batteries.length, MAX_BATTERIES)}>
            <div className="grid">
              {batteries.slice(0, MAX_BATTERIES).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            </ShowMore>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
