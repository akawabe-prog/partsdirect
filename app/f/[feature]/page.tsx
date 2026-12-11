import PageIndex from "@/components/PageIndex";
import StickyCta from "@/components/StickyCta";
import SwipeRow from "@/components/SwipeRow";
import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Placeholder from "@/components/Placeholder";
import ProductCard from "@/components/ProductCard";
import RelatedFeatures from "@/components/RelatedFeatures";
import ShowcaseCard from "@/components/ShowcaseCard";
import ToolCard from "@/components/ToolCard";
import { FEATURES, findFeature, ISSUE, resolveTool } from "@/lib/features";
import { itemImage } from "@/lib/images";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";

type Props = { params: Promise<{ feature: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const feature = findFeature((await params).feature);
  if (!feature) return {};
  const first = feature.tools.map(resolveTool).find((tool) => tool !== null);
  return pageMeta({ title: `${feature.title}｜特集`, description: feature.deck, path: `/f/${feature.slug}`, image: first ? itemImage(first.id, "l") : undefined });
}

/**
 * 特集の記事ページ。大きな写真、見開きのような章立て、抜き書きで、雑誌のように読ませる。
 * 最短モードでは、紹介している商品を記事より先に出す。内容は両モードで同じ。
 */
export default async function FeaturePage({ params }: Props) {
  const feature = findFeature((await params).feature);
  if (!feature) notFound();

  const prefs = await getPrefs("browse");
  const tools = feature.tools.map(resolveTool).filter((tool) => tool !== null);
  const others = FEATURES.filter((other) => other.slug !== feature.slug);
  // 抜き書きは、章のまんなかに挟む。
  const quoteAfter = Math.ceil(feature.chapters.length / 2) - 1;

  const toolsBlock = (
    <section id="tools" className="section">
      <div className="ed-masthead">
        <p className="ed-label" aria-hidden="true">
          Tools
        </p>
        <h2 className="ed-heading">この特集の道具</h2>
        <p className="ed-issue">{tools.length} ITEMS</p>
      </div>
      <SwipeRow>
        {tools.map((tool) =>
          tool.product ? (
            <ProductCard key={tool.id} product={tool.product} badge={tool.shelfName} />
          ) : tool.item ? (
            <ShowcaseCard key={tool.id} item={tool.item} badge={tool.shelfName} />
          ) : null,
        )}
      </SwipeRow>
      <p className="note">価格と在庫は各モールでご確認ください。</p>
    </section>
  );

  // スマホ用の目次：章と、紹介している商品のまとめ（最短モードでは商品が先）
  const chapterItems = feature.chapters.map((chapter, index) => ({ id: `ch-${index + 1}`, label: `${String(index + 1).padStart(2, "0")} ${chapter.heading}` }));
  const toolsItem = { id: "tools", label: `道具（${tools.length}点）` };
  const indexItems = prefs.mode === "fast" ? [toolsItem, ...chapterItems] : [...chapterItems, toolsItem];

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "特集", path: "/f" }, { name: feature.title }])} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main ed-page">
        <header className="ed-head">
          <p className="crumb">
            <Link href="/">トップ</Link>　›　<Link href="/f">特集</Link>　›　{feature.kicker}
          </p>
          <p className="ed-kicker">
            Feature {feature.no}｜{feature.kicker}
          </p>
          <h1 className="ed-title">{feature.title}</h1>
          <p className="ed-deck">{feature.deck}</p>
          <p className="ed-meta">
            <span>{ISSUE}</span>
            <span>文・写真：[担当者名]</span>
          </p>
        </header>

        <figure className="ed-cover">
          <Placeholder label={feature.cover} ratio="21 / 9" video />
        </figure>

        {prefs.mode === "fast" && toolsBlock}

        <p className="ed-intro">{feature.intro}</p>

        {feature.chapters.map((chapter, index) => {
          const tool = chapter.tool ? resolveTool(chapter.tool) : null;
          return (
            <Fragment key={chapter.heading}>
              <section id={`ch-${index + 1}`} className={index % 2 === 1 ? "ed-spread flip" : "ed-spread"}>
                <figure className="ed-spread-photo">
                  <Placeholder label={chapter.photo} ratio="4 / 3" video={chapter.video} />
                </figure>
                <div className="ed-spread-text">
                  <p className="ed-chapter-no" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2 className="ed-chapter-title">{chapter.heading}</h2>
                  {chapter.body.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  {tool && <ToolCard tool={tool} />}
                </div>
              </section>
              {index === quoteAfter && <blockquote className="ed-quote">{feature.quote}</blockquote>}
            </Fragment>
          );
        })}

        <div className="ed-gallery">
          {feature.gallery.map((photo, index) => (
            <Placeholder key={photo} label={photo} ratio={index === 0 ? "auto" : "3 / 2"} />
          ))}
        </div>

        {prefs.mode !== "fast" && toolsBlock}

        <section className="card about-teaser">
          <div>
            <p className="eyebrow red">あわせて見る</p>
            <h2 className="section-title">{feature.link.title}</h2>
          </div>
          <Link href={feature.link.href} className="pill">
            {feature.link.label}
          </Link>
        </section>

        <RelatedFeatures features={others} title="ほかの特集" />
      </main>
      <StickyCta hideWhen="tools">
        <a href="#tools" className="cta-jump">
          この特集の道具を見る（{tools.length}点）
        </a>
      </StickyCta>
      <Footer />
    </div>
  );
}
