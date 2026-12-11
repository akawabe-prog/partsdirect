import PageIndex from "@/components/PageIndex";
import SwipeRow from "@/components/SwipeRow";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ClerkChat from "@/components/ClerkChat";
import FeatureIssue from "@/components/FeatureIssue";
import FindTabs from "@/components/FindTabs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Placeholder from "@/components/Placeholder";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import SectionThumb from "@/components/SectionThumb";
import ShowcaseCard from "@/components/ShowcaseCard";
import { GROUPS, liveSections } from "@/lib/catalog";
import { FEATURES } from "@/lib/features";
import { brandHref, FEATURED_BRANDS, getBrand } from "@/lib/brands";
import { IMAGE_BASE, itemImage } from "@/lib/images";
import { getPrefs, vehicleRef, type Prefs } from "@/lib/prefs";
import { fitInfo, isFeatured, products, vehicleLabel } from "@/lib/products";
import { SCENES } from "@/lib/scenes";
import { organizationLd, pageMeta, websiteLd } from "@/lib/site";
import { showcaseLead, showcaseMakers } from "@/lib/showcase";

export const metadata: Metadata = pageMeta({ path: "/" });

type BlockKey = "finder" | "feature" | "quick" | "editorial" | "findtabs" | "scenes" | "shelves" | "picks" | "ai" | "movie" | "task" | "groups" | "brands" | "about" | "journal";

// 同じ部品を、モードごとに並べ替える。内容は両モードで同じ。
// どちらのモードも、冒頭はバイクの写真・動画、その次に複数の売り場を見せる。
const INDEX_LABELS: Partial<Record<BlockKey, string>> = { findtabs: "さがす", editorial: "特集", picks: "注目の商品", ai: "相談", movie: "動画", task: "作業・モール", journal: "読みもの" };

// スマホでは、この4つを「さがす」のタブ1か所にまとめて切り替える（FindTabs）。findtabs は、4つのうち最初のものの直前に置く。
const FIND_MEMBERS: BlockKey[] = ["shelves", "scenes", "groups", "brands"];

const ORDER: Record<Prefs["mode"], BlockKey[]> = {
  fast: ["finder", "findtabs", "shelves", "ai", "picks", "editorial", "scenes", "movie", "task", "groups", "brands", "journal", "about"],
  browse: ["feature", "quick", "editorial", "findtabs", "scenes", "movie", "shelves", "picks", "ai", "task", "groups", "brands", "about", "journal"],
};

// 人気の売り場。写真は、その売り場の商品の実物写真を使う。
const SHELVES = [
  { slug: "tire", name: "タイヤ" },
  { slug: "helmet", name: "ヘルメット" },
  { slug: "box", name: "リアボックス" },
  { slug: "battery", name: "バッテリー" },
  { slug: "oil", name: "オイル" },
  { slug: "gadget", name: "スマホ・インカム" },
  { slug: "security", name: "ロック・カバー" },
  { slug: "wash", name: "洗車用品" },
];

// 注目の商品：売り場ごとに1点ずつ。
const PICKS = [
  { slug: "helmet", name: "ヘルメット" },
  { slug: "tire", name: "タイヤ" },
  { slug: "box", name: "リアボックス" },
  { slug: "gadget", name: "スマホ・インカム" },
  { slug: "oil", name: "オイル" },
  { slug: "security", name: "ロック・カバー" },
  { slug: "vehicle", name: "電動キックボード" },
];

const MOVIES = [
  { slug: "helmet", video: "ヘルメットの選び方（縦型動画）" },
  { slug: "box", video: "リアボックスの取り付け（縦型動画）" },
];

function SectionHead({ en, title, more }: { en: string; title: string; more?: { href: string; label: string } }) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow en">{en}</p>
        <h2 className="section-title">{title}</h2>
      </div>
      {more && (
        <Link href={more.href} className="more">
          {more.label}
        </Link>
      )}
    </div>
  );
}

function Mini({ id, title, note, href }: { id: string; title: string; note: string; href: string }) {
  return (
    <Link href={href} className="mini-product">
      <ProductImage src={itemImage(id)} alt="" />
      <span>
        {title}
        <br />
        <span className="note">{note}</span>
      </span>
    </Link>
  );
}

export default async function TopPage() {
  const prefs = await getPrefs("browse");
  const ref = vehicleRef(prefs);
  const label = ref ? vehicleLabel(ref) : "";
  const fitting = ref ? fitInfo(ref).batteries : [];
  const battery = fitting[0] ?? products.find(isFeatured);
  const batteryHref = fitting.length > 0 ? "/c/battery?fit=1" : "/c/battery";
  const helmet = showcaseLead("helmet");
  const box = showcaseLead("box");

  const blocks: Record<BlockKey, ReactNode> = {
    // 最短モードの冒頭：バイクの写真の上に、車種と売り場への近道を重ねる
    finder: (
      <section className="hero">
        <Placeholder label="メインビジュアル（バイクの写真・動画）" className="cover" ratio="auto" />
        <div className="hero-panel">
          <p className="note">{ref ? `マイ車種：${label}` : "車種は未登録です"}</p>
          <h1 className="hero-title">{ref ? `${label}のパーツと用品を探す` : "バイクのパーツと用品を、車種から探す"}</h1>
          <div className="chips">
            <Link href="/c/tire" className="chip">
              タイヤ
            </Link>
            <Link href={batteryHref} className="chip">
              バッテリー{ref ? `（${fitting.length}点）` : ""}
            </Link>
            <Link href="/c/oil" className="chip">
              オイル
            </Link>
            <Link href="/c/brake" className="chip">
              ブレーキ
            </Link>
            <Link href="/c/helmet" className="chip">
              ヘルメット
            </Link>
            <Link href="/c/box" className="chip">
              リアボックス
            </Link>
          </div>
          <p className="note">
            {ref ? "車種はヘッダーの「車種」から変えられます。" : "ヘッダーの「車種を登録」から選べます。"}
            車種での絞り込みは、いまはバッテリーに対応しています。
          </p>
        </div>
      </section>
    ),

    // 回遊モードの冒頭：バイクのある暮らしの動画と、その動画に出てくる商品
    feature: (
      <section className="hero">
        <Placeholder label="メイン動画（走るバイクとライダー・自動再生）" className="cover" ratio="auto" />
        <div className="hero-panel">
          <p className="eyebrow red">MOVIE</p>
          <h1 className="hero-title">バイクのある毎日を、もっと自分の手で。</h1>
          <p>通勤の足も、週末のツーリングも。選び方から取り付けまで、動画と読みもので確かめられます。</p>
          <a href="#shelves" className="pill">
            売り場を見る
          </a>
        </div>
        <div className="hero-side">
          <p className="note">この動画に出てくる商品</p>
          {helmet && <Mini id={helmet.id} title={`${helmet.maker} ${helmet.name}`} note="ヘルメット" href="/c/helmet" />}
          {box && <Mini id={box.id} title={`${box.maker} ${box.name}`} note="リアボックス" href="/c/box" />}
          {battery && (
            <Mini
              id={battery.id}
              title={`${battery.maker} ${battery.name.split("(")[0]}`}
              note={fitting.includes(battery) ? `${label}の適合車種に記載` : "バッテリー"}
              href={isFeatured(battery) ? `/p/${battery.id}` : batteryHref}
            />
          )}
        </div>
      </section>
    ),

    quick: (
      <div className="grid">
        <Link href={ref ? `/v/${encodeURIComponent(ref.model)}` : "/v"} className="card link-card">
          <span>
            <strong>{ref ? `マイ車種：${label}` : "車種から探す"}</strong>
            <span>{ref ? "この車種のパーツをまとめて見る" : "車種を登録すると、合うものだけを表示"}</span>
          </span>
        </Link>
        <a href="#ai" className="card link-card">
          <span>
            <strong>相談して探す</strong>
            <span>質問に答えるだけで、合う商品が分かる</span>
          </span>
        </a>
        <a href="#mall" className="card link-card">
          <span>
            <strong>今日お得なモール</strong>
            <span>各モールのキャンペーンを見る</span>
          </span>
        </a>
      </div>
    ),

    // スマホ用：探し方の切り替え（パソコンでは出ない）
    findtabs: <FindTabs />,

    // 特集：雑誌の目次のように、読みものを大きく見せる
    editorial: <FeatureIssue features={FEATURES} />,

    // シーンから探す：バイクの写真を大きく見せ、関係する売り場へつなぐ
    scenes: (
      <section className="section">
        <SectionHead en="SCENES" title="乗り方から探す" />
        <div className="grid">
          {SCENES.map((scene) => (
            <Link key={scene.slug} href={`/s/${scene.slug}`} className="card tile">
              <Placeholder label={scene.photo} ratio="4 / 3" />
              <span className="tile-body">
                <strong>{scene.title}</strong>
                <span>{scene.shelves.map((shelf) => shelf.name).join("、")}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    ),

    shelves: (
      <section id="shelves" className="section">
        <SectionHead en="POPULAR" title="人気の売り場" />
        <div className="grid tiles">
          {SHELVES.map((shelf) => (
            <Link key={shelf.slug} href={shelf.slug === "battery" ? batteryHref : `/c/${shelf.slug}`} className="card tile">
              <SectionThumb slug={shelf.slug} label={`${shelf.name}の写真`} />
              <span className="tile-body">
                <strong>{shelf.name}</strong>
                <span>{shelf.slug === "battery" ? "バッテリーマン、ProSelect ほか" : `${showcaseMakers(shelf.slug, 2).join("、")} ほか`}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    ),

    picks: (
      <section className="section">
        <SectionHead en="TOP ITEMS" title="注目の商品" />
        <SwipeRow>
          {PICKS.map((pick) => {
            const item = showcaseLead(pick.slug);
            return item ? <ShowcaseCard key={pick.slug} item={item} badge={pick.name} /> : null;
          })}
          {battery && <ProductCard product={battery} badge="バッテリー" />}
        </SwipeRow>
      </section>
    ),

    // 店員ガイド：選択肢で進めるヒアリング。外部のAIは使っていない。いま案内できるのはバッテリー。
    ai: (
      <section id="ai" className="card ai-box">
        <div>
          <p className="eyebrow red">相談して探す</p>
          <h2 className="section-title">店員に聞くように、選べます。</h2>
          <p className="note">型番が分からなくても大丈夫です。いくつかの質問に答えると、お乗りの車種に合う商品をご案内します。いまご案内できるのは、バイクのバッテリーです。</p>
        </div>
        <ClerkChat imageBase={IMAGE_BASE} />
      </section>
    ),

    // 動画と商品を並べる
    movie: (
      <section className="section">
        <SectionHead en="SHOP THE MOVIE" title="動画で見て、そのまま選ぶ" />
        <SwipeRow>
          {MOVIES.map((movie) => {
            const item = showcaseLead(movie.slug);
            if (!item) return null;
            return (
              <Fragment key={movie.slug}>
                <div className="short">
                  <Placeholder label={movie.video} ratio={prefs.mode === "browse" ? "9 / 16" : "4 / 3"} video />
                  <Link href={`/c/${movie.slug}`} className="short-tag">
                    <ProductImage src={itemImage(item.id)} alt="" />
                    <span>
                      {item.maker} {item.name}
                    </span>
                  </Link>
                </div>
                <ShowcaseCard item={item} badge="MOVIE" />
              </Fragment>
            );
          })}
        </SwipeRow>
      </section>
    ),

    task: (
      <div className="grid">
        <section className="section">
          <SectionHead en="HOW TO" title="症状・作業から探す" />
          <div className="chips">
            <Link href="/t/battery-replace" className="chip">
              エンジンがかからない
            </Link>
            {["パンクした", "オイルを交換したい", "タイヤを替えたい", "ブレーキが鳴く"].map((name) => (
              <span key={name} className="chip soon" title="準備中">
                {name}
              </span>
            ))}
          </div>
        </section>
        <section id="mall" className="section">
          <SectionHead en="MALL" title="今日お得なモール" />
          <div className="card mall-list">
            <p>
              <strong>楽天市場店</strong>
              <span>[開催中のキャンペーン名]</span>
            </p>
            <p>
              <strong>Yahoo!ショッピング店</strong>
              <span>LINE友だち追加で100円OFFクーポン</span>
            </p>
            <p>
              <strong>Amazon店</strong>
              <span>[開催中のセール名]</span>
            </p>
          </div>
        </section>
      </div>
    ),

    groups: (
      <section className="section">
        <SectionHead en="PRODUCTS" title="カテゴリから探す" />
        <div className="grid">
          {GROUPS.map((group) => {
            const live = liveSections(group);
            return (
              <Link key={group.slug} href={`/g/${group.slug}`} className="card tile">
                <SectionThumb slug={live[0]?.slug} label={group.photo} />
                <span className="tile-body">
                  <strong>{group.name}</strong>
                  <span>
                    {group.sections
                      .slice(0, 3)
                      .map((section) => section.name)
                      .join("、")}{" "}
                    ほか
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    ),

    brands: (
      <section className="section">
        <SectionHead en="BRANDS" title="取り扱いブランド" more={{ href: "/b", label: "ブランドの一覧" }} />
        <div className="chips">
          {FEATURED_BRANDS.filter((name) => getBrand(name)).map((name) => (
            <Link key={name} href={brandHref(name)} className="chip brand">
              {name}
            </Link>
          ))}
        </div>
      </section>
    ),

    about: (
      <section className="card about-teaser">
        <div>
          <p className="eyebrow en">ABOUT</p>
          <h2 className="section-title">パーツダイレクトとは</h2>
          <p className="note">DIYなバイク乗りを応援。合うものを確かめて、いつものモールで買えるお店です。</p>
        </div>
        <Link href="/about" className="pill">
          くわしく見る
        </Link>
      </section>
    ),

    journal: (
      <section className="section">
        <SectionHead en="JOURNAL" title="読みもの" />
        <SwipeRow>
          {[
            { tag: "選び方", title: "モトボワットBB リアボックス｜容量別の選び方", photo: "リアボックスを付けたバイクの写真", video: false, href: null },
            { tag: "選び方", title: "TIMSUN｜用途で選ぶバイクタイヤ", photo: "タイヤ交換の写真", video: false, href: null },
            { tag: "やり方", title: "バイクのバッテリー交換方法｜自分でできる5ステップ", photo: "動画つきの記事", video: true, href: "/t/battery-replace" },
          ].map((article) => (
            <article key={article.title} className="section" style={{ gap: 10 }}>
              <Placeholder label={article.photo} video={article.video} />
              <p className="eyebrow red">{article.tag}</p>
              <h3 style={{ fontSize: 17, lineHeight: 1.6 }}>{article.href ? <Link href={article.href}>{article.title}</Link> : article.title}</h3>
              {!article.href && <p className="note">準備中</p>}
            </article>
          ))}
        </SwipeRow>
      </section>
    ),
  };

  // スマホ用の目次：いまのモードの並び順のまま、見出しのある部品だけを出す
  const order = ORDER[prefs.mode];
  const indexItems = order.filter((key) => INDEX_LABELS[key]).map((key) => ({ id: `sec-${key}`, label: INDEX_LABELS[key]! }));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={organizationLd()} />
      <JsonLd data={websiteLd()} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main" data-find="shelves" style={{ "--find-order": order.indexOf("findtabs") } as CSSProperties}>
        {order.map((key, index) => (
          <div key={key} id={`sec-${key}`} className={key === "findtabs" ? "sec only-mobile" : FIND_MEMBERS.includes(key) ? "sec find-member" : "sec"} style={{ order: index }}>
            {blocks[key]}
          </div>
        ))}
      </main>
      <Footer />
    </div>
  );
}
