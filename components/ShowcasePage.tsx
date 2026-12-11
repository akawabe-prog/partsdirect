import Link from "next/link";
import Footer from "./Footer";
import Header from "./Header";
import JsonLd from "./JsonLd";
import Placeholder from "./Placeholder";
import RelatedFeatures from "./RelatedFeatures";
import ShowcaseCard from "./ShowcaseCard";
import ShowMore from "./ShowMore";
import { liveSections, type Group, type Section } from "@/lib/catalog";
import { relatedFeatures } from "@/lib/features";
import type { Prefs } from "@/lib/prefs";
import { showcaseItems } from "@/lib/showcase";
import { breadcrumbLd } from "@/lib/site";

/** バッテリー以外の売り場のページ。代表的な商品だけを並べる。 */
export default function ShowcasePage({ prefs, group, section }: { prefs: Prefs; group: Group; section: Section }) {
  const items = showcaseItems(section.slug ?? "");
  const others = liveSections(group).filter((item) => item.slug !== section.slug);

  const crumb = (
    <p className="crumb">
      <Link href="/">トップ</Link>　›　<Link href={`/g/${group.slug}`}>{group.name}</Link>　›　{section.name}
    </p>
  );
  const count = <p className="note">代表的な {items.length}点を掲載しています。全商品の掲載と、車種での絞り込みは準備中です。</p>;

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: group.name, path: `/g/${group.slug}` }, { name: section.name }])} />
      <Header prefs={prefs} />
      <main className="container main">
        {prefs.mode === "fast" ? (
          <section className="banner">
            <Placeholder label={`${section.name}の写真・動画`} className="cover" ratio="auto" />
            <div className="banner-panel">
              {crumb}
              <h1 className="page-title">{section.name}</h1>
              {count}
            </div>
          </section>
        ) : (
          <section className="section">
            {crumb}
            <div className="lead">
              <div>
                <p className="eyebrow red">{group.name}</p>
                <h1 className="page-title">{section.name}</h1>
                <p>{group.lead}</p>
                {count}
              </div>
              <div>
                <Placeholder label={`${section.name}を使っている写真・動画`} ratio="16 / 10" video />
              </div>
            </div>
          </section>
        )}

        <section className="section">
          <div>
            <p className="eyebrow en">ITEMS</p>
            <h2 className="section-title">{section.name}の商品</h2>
          </div>
          <ShowMore kind="cards" total={items.length}>
          <div className="grid">
            {items.map((item) => (
              <ShowcaseCard key={item.id} item={item} badge={item.type} />
            ))}
          </div>
          </ShowMore>
          <p className="note">価格と在庫は各モールでご確認ください。</p>
        </section>

        <RelatedFeatures features={relatedFeatures({ shelves: [section.slug ?? ""] })} />

        <section className="section">
          <div>
            <p className="eyebrow en">MORE</p>
            <h2 className="section-title">{group.name}のほかの売り場</h2>
          </div>
          <div className="chips">
            {others.map((item) => (
              <Link key={item.slug} href={`/c/${item.slug}`} className="chip">
                {item.name}
              </Link>
            ))}
            <Link href={`/g/${group.slug}`} className="chip primary">
              {group.name}をすべて見る
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
