import ShowMore from "@/components/ShowMore";
import Tabs from "@/components/Tabs";
import StickyCta from "@/components/StickyCta";
import PageIndex from "@/components/PageIndex";
import SwipeRow from "@/components/SwipeRow";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MallButtons from "@/components/MallButtons";
import Placeholder from "@/components/Placeholder";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import ShowcasePage from "@/components/ShowcasePage";
import { findSection } from "@/lib/catalog";
import { relatedFeatures } from "@/lib/features";
import { itemImage } from "@/lib/images";
import { sectionTitle, showcaseLead, showcaseMakers } from "@/lib/showcase";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { getPrefs, vehicleRef, type Prefs } from "@/lib/prefs";
import { compatCodes, fitInfo, fitSummary, getVehicle, imageUrl, isFeatured, listMakers, listTypes, meta, products, vehicleLabel } from "@/lib/products";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

type BlockKey = "title" | "fit" | "list" | "guide" | "feature";

const INDEX_LABELS: Partial<Record<BlockKey, string>> = { fit: "マイ車種", list: "商品一覧", guide: "選び方", feature: "特集" };

const ORDER: Record<Prefs["mode"], BlockKey[]> = {
  fast: ["title", "fit", "list", "guide", "feature"],
  browse: ["title", "guide", "feature", "fit", "list"],
};

const PAGE_SIZE = 50;
const TOP_MAKERS = 10;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category } = await params;
  if (category !== "battery") {
    const found = findSection(category);
    if (!found) return {};
    const makers = showcaseMakers(category, 3);
    return pageMeta({
      title: sectionTitle(found.group, found.section),
      description: `${makers.length > 0 ? `${makers.join("、")}など、` : ""}${sectionTitle(found.group, found.section)}の代表的な商品を掲載しています。楽天市場・Yahoo!ショッピングの商品ページへ進めます。`,
      path: `/c/${category}`,
      image: showcaseLead(category) ? itemImage(showcaseLead(category)!.id, "l") : undefined,
    });
  }

  // バッテリーの売り場：種類かブランドの絞り込みまでは、それぞれを1つのページとして扱う。
  const query = await searchParams;
  const type = listTypes().find((item) => item.name === first(query.type));
  const maker = listMakers().find((item) => item.name === first(query.maker));
  const page = Math.max(1, Number.parseInt(first(query.page), 10) || 1);
  const subject = `${maker ? `${maker.name}の` : ""}${type ? `バイク用${type.name}` : "バイク用バッテリー"}`;
  const search = new URLSearchParams();
  if (type) search.set("type", type.name);
  if (maker) search.set("maker", maker.name);
  if (page > 1) search.set("page", String(page));
  const text = search.toString();
  const unknownFilter = (first(query.type) !== "" && !type) || (first(query.maker) !== "" && !maker);
  return pageMeta({
    title: `${subject}${page > 1 ? `（${page}ページ目）` : ""}`,
    description:
      type || maker
        ? `${subject}を${(type && maker ? Math.min(type.count, maker.count) : (type ?? maker)!.count) > 0 ? "一覧で" : ""}掲載しています。車種や型番から探せて、楽天市場・Yahoo!ショッピングの商品ページへ進めます。`
        : "バイク用バッテリーを車種や型番から探せます。選び方と、自分でできる交換の手順もまとめています。",
    path: text ? `/c/battery?${text}` : "/c/battery",
    // キーワード検索、マイ車種での絞り込み、種類とブランドの掛け合わせは、検索エンジンに載せない。
    index: first(query.q) === "" && first(query.fit) === "" && !(type && maker) && !unknownFilter,
  });
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** 選び方：3つの要点。スマホではタブで切り替え、パソコンでは3つを横に並べる。 */
function Guide() {
  return (
    <Tabs
      mobileOnly
      ariaLabel="選び方と交換の手順"
      panelsClassName="guide-points"
      tabs={[
        {
          key: "code",
          label: "1 型番を確かめる",
          content: (
            <>
              <Placeholder label="型番が書かれた部分の写真" />
              <h3>
                <span>1</span>　型番を確かめる
              </h3>
              <p>いま付いているバッテリーの型番（例：YTX4L-BS）と同じか、互換の型番を選びます。</p>
            </>
          ),
        },
        {
          key: "type",
          label: "2 種類を知る",
          content: (
            <>
              <Placeholder label="3種類を並べた写真" />
              <h3>
                <span>2</span>　種類を知る
              </h3>
              <p>密閉型MF、開放型、リチウムイオンの3種類があります。いま付いているものと同じ種類を選ぶのが基本です。</p>
            </>
          ),
        },
        {
          key: "swap",
          label: "3 自分で交換する",
          content: (
            <>
              <Placeholder label="交換の動画" video />
              <h3>
                <span>3</span>　自分で交換する
              </h3>
              <ol className="steps">
                <li>シートやカバーを外して、バッテリーを出す</li>
                <li>マイナス端子、プラス端子の順に外す</li>
                <li>古いバッテリーを取り出す</li>
                <li>新しいバッテリーを入れ、プラス端子、マイナス端子の順に付ける</li>
                <li>エンジンがかかることを確かめる</li>
              </ol>
            </>
          ),
        },
      ]}
    />
  );
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  // バッテリー以外の売り場は、代表的な商品だけを並べる簡易なページを出す。
  if (category !== "battery") {
    const found = findSection(category);
    if (!found) notFound();
    return <ShowcasePage prefs={await getPrefs("fast")} group={found.group} section={found.section} />;
  }

  const query = await searchParams;
  const filters = { q: first(query.q), type: first(query.type), maker: first(query.maker), fit: first(query.fit) === "1" ? "1" : "" };
  const prefs = await getPrefs("fast");
  const ref = vehicleRef(prefs);
  const info = ref ? fitInfo(ref) : null;
  const label = ref ? vehicleLabel(ref) : "";
  const fitIds = new Set(info?.batteries.map((product) => product.id));
  const fitOnly = filters.fit === "1" && info !== null;

  const needle = filters.q.toLowerCase();
  const list = products.filter((p) => {
    if (filters.type && p.type !== filters.type) return false;
    if (filters.maker && p.maker !== filters.maker) return false;
    if (fitOnly && !fitIds.has(p.id)) return false;
    if (!needle) return true;
    const text = [p.name, p.maker, p.type, ...compatCodes(p), ...p.fit.flatMap((f) => [f.model, ...f.codes])].join(" ").toLowerCase();
    return text.includes(needle);
  });
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(first(query.page), 10) || 1));
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // いまの絞り込みを保ったまま、一部だけ変えたURLを作る。
  const hrefWith = (changes: Partial<typeof filters> & { page?: number }) => {
    const next = { ...filters, ...changes };
    const search = new URLSearchParams();
    for (const key of ["q", "type", "maker", "fit"] as const) if (next[key]) search.set(key, next[key]);
    if (changes.page && changes.page > 1) search.set("page", String(changes.page));
    const text = search.toString();
    return text ? `/c/battery?${text}` : "/c/battery";
  };

  const makers = listMakers();
  const heading = filters.q ? `「${filters.q}」の検索結果` : fitOnly ? `${label}に合うバッテリー` : filters.type || filters.maker || "すべての商品";

  const crumb = (
    <p className="crumb">
      <Link href="/">トップ</Link>　›　<Link href="/g/consumables">消耗品・交換パーツ</Link>　›　バッテリー　›　バイク
    </p>
  );
  const count = (
    <p className="note">
      取扱 {products.length}点{meta.source === "sample" ? "（サンプルデータ）" : "（バッテリー本体のほか、充電器や取付部品を含みます）"}
    </p>
  );

  const blocks: Record<BlockKey, ReactNode> = {
    title:
      prefs.mode === "fast" ? (
        <section className="banner">
          <Placeholder label="カテゴリの写真・動画" className="cover" ratio="auto" />
          <div className="banner-panel">
            {crumb}
            <h1 className="page-title">バイク用バッテリー</h1>
            {count}
          </div>
        </section>
      ) : (
        <section className="section">
          {crumb}
          <div className="lead">
            <div>
              <p className="eyebrow red">選び方ガイド</p>
              <h1 className="page-title">バイク用バッテリー</h1>
              <p>型番さえ分かれば、バッテリー選びはむずかしくありません。確かめ方と種類の違い、自分で交換する手順までを1ページにまとめました。</p>
              {count}
            </div>
            <div>
              <Placeholder label="バッテリー交換の写真・動画" ratio="16 / 10" video />
            </div>
          </div>
        </section>
      ),

    fit: (
      <section className="fit-box">
        {!ref || !info ? (
          <>
            <h2 className="fit-title">車種を登録すると、合うバッテリーだけを表示します</h2>
            <p className="note">
              ヘッダーの「車種を登録」から選ぶか、<Link href="/v">車種の一覧</Link>から探してください。
            </p>
          </>
        ) : info.batteries.length === 0 ? (
          <>
            <p className="note">マイ車種：{label}</p>
            <h2 className="fit-title">{label}に合うバッテリーは、いまの商品データでは見つかりませんでした</h2>
          </>
        ) : info.ambiguous ? (
          <>
            <div>
              <p className="note">マイ車種：{label}</p>
              <h2 className="fit-title">{label}に合うバッテリーは、年式や仕様で型番が分かれます</h2>
            </div>
            <p className="note">
              いま付いているバッテリーと同じ型番のものを選んでください。
              {!ref.code && (getVehicle(ref.model)?.codes.length ?? 0) > 1 ? "ヘッダーの「車種」から型式を登録すると、さらに絞り込めます。" : ""}
            </p>
            {/* 型番ごとの候補を、タブで切り替える */}
            <Tabs
              ariaLabel="いま付いているバッテリーの型番"
              tabs={info.groups.slice(0, 4).map((group) => ({
                key: group.code,
                label: `${group.code}（${group.products.length}点）`,
                content: (
                  <div className="fit-group">
                      <div className="section-head">
                        <h3>
                          {group.code} 互換（{group.products.length}点）
                        </h3>
                        <Link href={hrefWith({ q: group.code, type: "", maker: "", fit: "1" })} className="more">
                          この型番をすべて見る
                        </Link>
                      </div>
                      <SwipeRow>
                        {group.products.slice(0, 3).map((product) => (
                          <ProductCard key={product.id} product={product} badge={`${group.code} 互換`} />
                        ))}
                      </SwipeRow>
                  </div>
                ),
              }))}
            />
          </>
        ) : (
          <>
            <div className="section-head">
              <div>
                <p className="note">マイ車種：{label}</p>
                <h2 className="fit-title">
                  {label}に合うバッテリー（{info.batteries.length}点）
                </h2>
              </div>
              <Link href={hrefWith({ q: "", type: "", maker: "", fit: "1" })} className="more">
                {info.batteries.length}点をすべて見る
              </Link>
            </div>
            <SwipeRow>
              {info.batteries.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} badge="適合車種に記載" />
              ))}
            </SwipeRow>
            <p className="note">
              {info.groups[0] ? `型番の目安は ${info.groups[0].code} です。` : ""}
              年式や仕様で異なる場合があります。ご注文の前に、いま付いているバッテリーの型番もご確認ください。価格と在庫は各モールでご確認ください。
            </p>
          </>
        )}
      </section>
    ),

    list: (
      <div className="columns" id="list">
        <aside className="card">
          <h2 className="section-title" style={{ fontSize: 17 }}>
            絞り込み
          </h2>
          {info && info.batteries.length > 0 && (
            <nav aria-label="車種で絞り込む" className="filter">
              <a href={hrefWith({ fit: fitOnly ? "" : "1" })} aria-current={fitOnly}>
                {label}に合うものだけ <span>{info.batteries.length}</span>
              </a>
            </nav>
          )}
          <h3 className="filter-title">種類</h3>
          <nav aria-label="種類で絞り込む" className="filter">
            <a href={hrefWith({ type: "" })} aria-current={filters.type === ""}>
              すべての種類 <span>{products.length}</span>
            </a>
            {listTypes().map((item) => (
              <a key={item.name} href={hrefWith({ type: item.name })} aria-current={filters.type === item.name}>
                {item.name} <span>{item.count}</span>
              </a>
            ))}
          </nav>
          <h3 className="filter-title">ブランド</h3>
          <nav aria-label="ブランドで絞り込む" className="filter">
            <a href={hrefWith({ maker: "" })} aria-current={filters.maker === ""}>
              すべてのブランド <span>{makers.length}</span>
            </a>
            {makers.slice(0, TOP_MAKERS).map((item) => (
              <a key={item.name} href={hrefWith({ maker: item.name })} aria-current={filters.maker === item.name}>
                {item.name} <span>{item.count}</span>
              </a>
            ))}
          </nav>
          <details className="filter-more" open={makers.slice(TOP_MAKERS).some((item) => item.name === filters.maker)}>
            <summary>ほかのブランド（{makers.length - TOP_MAKERS}）</summary>
            <nav aria-label="ほかのブランドで絞り込む" className="filter">
              {makers.slice(TOP_MAKERS).map((item) => (
                <a key={item.name} href={hrefWith({ maker: item.name })} aria-current={filters.maker === item.name}>
                  {item.name} <span>{item.count}</span>
                </a>
              ))}
            </nav>
          </details>
          <Link href="/#ai" className="note">
            型番が分からないときは相談して探す
          </Link>
        </aside>
        <section className="card list">
          <div className="section-head">
            <h2 className="section-title" style={{ fontSize: 17 }}>
              {heading}
            </h2>
            <p className="note">
              {list.length}点{pages > 1 ? `（${(page - 1) * PAGE_SIZE + 1}〜${Math.min(page * PAGE_SIZE, list.length)}点目）` : ""}
            </p>
          </div>
          {list.length === 0 ? (
            <p>条件に合う商品が見つかりませんでした。</p>
          ) : (
            <ShowMore kind="rows" total={shown.length}>
            <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "50%" }}>
                      商品
                    </th>
                    <th scope="col" style={{ width: "22%" }}>
                      主な適合
                    </th>
                    <th scope="col" style={{ width: "28%" }}>
                      モールで見る
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((product) => (
                    <tr key={product.id}>
                      <th scope="row">
                        <div className="row-product">
                          <ProductImage src={imageUrl(product)} alt="" />
                          <span>
                            {isFeatured(product) ? <Link href={`/p/${product.id}`}>{product.name}</Link> : product.name}
                            <br />
                            <span className="note">
                              {product.maker}　{product.type}
                            </span>
                          </span>
                        </div>
                      </th>
                      <td>
                        <span className="note">{fitIds.has(product.id) ? `${label}（マイ車種）` : fitSummary(product)}</span>
                      </td>
                      <td>
                        <MallButtons productId={product.id} variant="compact" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </ShowMore>
          )}
          {pages > 1 && (
            <nav aria-label="ページ送り" className="pager">
              {page > 1 ? <a href={`${hrefWith({ page: page - 1 })}#list`}>前の{PAGE_SIZE}点</a> : <span />}
              <span className="note">
                {page} / {pages} ページ
              </span>
              {page < pages ? <a href={`${hrefWith({ page: page + 1 })}#list`}>次の{PAGE_SIZE}点</a> : <span />}
            </nav>
          )}
          <p className="note">商品名にリンクがあるものは、くわしい紹介ページがあります。そのほかは、各モールの商品ページへ直接進みます。</p>
        </section>
      </div>
    ),

    feature: <RelatedFeatures features={relatedFeatures({ shelves: ["battery"], task: "battery-replace" })} />,

    // 選び方：最短モードでは折りたたみ、回遊モードでは本文として展開する
    guide:
      prefs.mode === "fast" ? (
        <details className="card fold">
          <summary>＋　選び方と交換の手順</summary>
          <div className="fold-body">
            <Guide />
          </div>
        </details>
      ) : (
        <section className="section">
          <div>
            <p className="eyebrow en">GUIDE</p>
            <h2 className="section-title">選び方と交換の手順</h2>
          </div>
          <Guide />
        </section>
      ),
  };

  // スマホ用の目次：いまのモードの並び順のまま、見出しのある部品だけを出す
  const indexItems = ORDER[prefs.mode].filter((key) => INDEX_LABELS[key]).map((key) => ({ id: `sec-${key}`, label: INDEX_LABELS[key]! }));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "消耗品・交換パーツ", path: "/g/consumables" }, { name: "バイク用バッテリー" }])} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main">
        {ORDER[prefs.mode].map((key) => (
          <div key={key} id={`sec-${key}`} className="sec">
            {blocks[key]}
          </div>
        ))}
      </main>
      <StickyCta hideWhen="sec-list">
        <a href="#sec-list" className="cta-jump">
          商品一覧へ（{products.length}点）
        </a>
        <Link href="/#ai" className="cta-sub">
          相談して探す
        </Link>
      </StickyCta>
      <Footer />
    </div>
  );
}
