import PageIndex from "@/components/PageIndex";
import SwipeRow from "@/components/SwipeRow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import Placeholder from "@/components/Placeholder";
import ShelfRow from "@/components/ShelfRow";
import { relatedFeatures } from "@/lib/features";
import { getPrefs } from "@/lib/prefs";
import { findScene, SCENES } from "@/lib/scenes";
import { breadcrumbLd, pageMeta } from "@/lib/site";

type Props = { params: Promise<{ scene: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const scene = findScene((await params).scene);
  return scene
    ? pageMeta({
        title: `${scene.title}のバイク用品`,
        description: `${scene.lead}${scene.shelves.map((shelf) => shelf.name).join("、")}を紹介します。`,
        path: `/s/${scene.slug}`,
      })
    : {};
}

/** 乗り方（シーン）のページ。バイクの写真を大きく見せ、関係する売り場の商品を並べる。 */
export default async function ScenePage({ params }: Props) {
  const scene = findScene((await params).scene);
  if (!scene) notFound();

  const prefs = await getPrefs("browse");

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: `${scene.title}のバイク用品` }])} />
      <Header prefs={prefs} />
      <PageIndex items={scene.shelves.map((shelf) => ({ id: shelf.slug, label: shelf.name }))} />
      <main className="container main">
        <section className="banner banner-tall">
          <Placeholder label={scene.photo} className="cover" ratio="auto" />
          <div className="banner-panel">
            <p className="crumb">
              <Link href="/">トップ</Link>　›　乗り方から探す　›　{scene.title}
            </p>
            <h1 className="page-title">{scene.title}</h1>
            <p>{scene.lead}</p>
            <div className="chips">
              {scene.shelves.map((shelf) => (
                <a key={shelf.slug} href={`#${shelf.slug}`} className="chip">
                  {shelf.name}
                </a>
              ))}
            </div>
          </div>
        </section>

        <SwipeRow>
          {scene.gallery.map((photo, index) => (
            <Placeholder key={photo} label={photo} ratio="4 / 3" video={index === 1} />
          ))}
        </SwipeRow>

        {scene.shelves.map((shelf) => (
          <div key={shelf.slug} id={shelf.slug}>
            <ShelfRow slug={shelf.slug} name={shelf.name} />
          </div>
        ))}

        {scene.slug === "rain-winter" && (
          <section className="card about-teaser">
            <div>
              <p className="eyebrow red">やり方</p>
              <h2 className="section-title">寒い朝にかからなくなったら</h2>
              <p className="note">バッテリーの替えどきの見分け方と、自分でできる交換の手順をまとめています。</p>
            </div>
            <Link href="/t/battery-replace" className="pill">
              交換の手順を見る
            </Link>
          </section>
        )}

        <RelatedFeatures features={relatedFeatures({ scene: scene.slug, shelves: scene.shelves.map((shelf) => shelf.slug) })} />

        <section className="section">
          <div>
            <p className="eyebrow en">SCENES</p>
            <h2 className="section-title">ほかの乗り方</h2>
          </div>
          <div className="grid">
            {SCENES.filter((other) => other.slug !== scene.slug).map((other) => (
              <Link key={other.slug} href={`/s/${other.slug}`} className="card tile">
                <Placeholder label={other.photo} ratio="16 / 9" />
                <span className="tile-body">
                  <strong>{other.title}</strong>
                  <span>{other.shelves.map((shelf) => shelf.name).join("、")}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
