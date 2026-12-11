import Tabs from "@/components/Tabs";
import SwipeRow from "@/components/SwipeRow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import Placeholder from "@/components/Placeholder";
import ProductCard from "@/components/ProductCard";
import SectionThumb from "@/components/SectionThumb";
import ShowcaseCard from "@/components/ShowcaseCard";
import { findGroup, liveSections } from "@/lib/catalog";
import { relatedFeatures } from "@/lib/features";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { isFeatured, products } from "@/lib/products";
import { showcaseItems } from "@/lib/showcase";

type Props = { params: Promise<{ group: string }> };

const PER_SECTION = 4;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const group = findGroup((await params).group);
  if (!group) return {};
  const live = liveSections(group);
  return pageMeta({
    title: `${group.name}（バイク）`,
    description: `${group.lead}${live.length > 0 ? `${live.map((section) => section.name).join("、")}の売り場があります。` : ""}`,
    path: `/g/${group.slug}`,
    // 売り場がすべて準備中の大カテゴリは、中身ができるまで検索エンジンに載せない。
    index: live.length > 0,
  });
}

/** 大カテゴリのページ。売り場の一覧と、各売り場の代表的な商品を並べる。 */
export default async function GroupPage({ params }: Props) {
  const group = findGroup((await params).group);
  if (!group) notFound();

  const prefs = await getPrefs("browse");
  const live = liveSections(group);
  const soon = group.sections.filter((section) => !section.slug);

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: group.name }])} />
      <Header prefs={prefs} />
      <main className="container main">
        <section className="banner banner-tall">
          <Placeholder label={group.photo} className="cover" ratio="auto" />
          <div className="banner-panel">
            <p className="crumb">
              <Link href="/">トップ</Link>　›　{group.name}
            </p>
            <h1 className="page-title">{group.name}</h1>
            <p className="note">{group.lead}</p>
          </div>
        </section>

        <section id="shelves" className="section">
          <div>
            <p className="eyebrow en">CATEGORIES</p>
            <h2 className="section-title">売り場から探す</h2>
          </div>
          <div className="grid tiles">
            {group.sections.map((section) =>
              section.slug ? (
                <Link key={section.name} href={`/c/${section.slug}`} className="card tile">
                  <SectionThumb slug={section.slug} label={`${section.name}の写真`} />
                  <span className="tile-body">
                    <strong>{section.name}</strong>
                  </span>
                </Link>
              ) : (
                <div key={section.name} className="card tile tile-soon">
                  <Placeholder label={`${section.name}の写真`} ratio="16 / 10" />
                  <span className="tile-body">
                    <strong>{section.name}</strong>
                    <span>準備中</span>
                  </span>
                </div>
              ),
            )}
          </div>
          {soon.length > 0 && <p className="note only-mobile">準備中の売り場：{soon.map((section) => section.name).join("、")}</p>}
        </section>

        {/* 売り場ごとの商品：スマホではタブで切り替え、パソコンでは続けて見せる */}
        <Tabs
          mobileOnly
          ariaLabel="売り場ごとの商品"
          tabs={live.map((section) => ({
            key: section.slug ?? "",
            label: section.name,
            content: (
              <section id={section.slug} className="section">
                  <div className="section-head">
                    <div>
                      <p className="eyebrow en">ITEMS</p>
                      <h2 className="section-title">{section.name}</h2>
                    </div>
                    <Link href={`/c/${section.slug}`} className="more">
                      {section.name}をすべて見る
                    </Link>
                  </div>
                  <SwipeRow>
                    {section.slug === "battery"
                      ? products
                          .filter(isFeatured)
                          .slice(0, PER_SECTION)
                          .map((product) => <ProductCard key={product.id} product={product} />)
                      : showcaseItems(section.slug ?? "")
                          .slice(0, PER_SECTION)
                          .map((item) => <ShowcaseCard key={item.id} item={item} />)}
                  </SwipeRow>
                </section>
            ),
          }))}
        />

        <RelatedFeatures features={relatedFeatures({ shelves: live.map((section) => section.slug ?? "") })} />

        {live.length === 0 && <p className="note">この大カテゴリの売り場は、すべて準備中です。</p>}
      </main>
      <Footer />
    </div>
  );
}
