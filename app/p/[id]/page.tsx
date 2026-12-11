import ShowMore from "@/components/ShowMore";
import Tabs from "@/components/Tabs";
import StickyCta from "@/components/StickyCta";
import PageIndex from "@/components/PageIndex";
import SwipeRow from "@/components/SwipeRow";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FitNotice from "@/components/FitNotice";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import MallButtons from "@/components/MallButtons";
import MediaSlider from "@/components/MediaSlider";
import Placeholder from "@/components/Placeholder";
import ProductImage from "@/components/ProductImage";
import { relatedFeatures } from "@/lib/features";
import { getPrefs, vehicleRef, type Prefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { compatCodes, fitLevel, getProduct, imageUrl, isFeatured, products, vehicleLabel, type Fit, type Product } from "@/lib/products";

type Props = { params: Promise<{ id: string }> };
type BlockKey = "lead" | "buy" | "gallery" | "fit" | "others" | "details" | "feature";

const INDEX_LABELS: Partial<Record<BlockKey, string>> = { buy: "購入", details: "適合・同じ型番", gallery: "取り付け", feature: "特集" };

const ORDER: Record<Prefs["mode"], BlockKey[]> = {
  // fit（適合車種）と others（同じ型番の商品）は、details の中でタブにまとめて出す
  fast: ["buy", "details", "gallery", "feature"],
  browse: ["lead", "gallery", "buy", "feature", "details"],
};

const MAX_OTHERS = 8;
// 適合車種は、最初にこの数まで見せる（残りは「ほかの車種を表示」で開く）
const MAX_FIT = 12;

/** 紹介ページを持つのは主力の商品だけ。そのほかは一覧からモールへ直接進む。 */
function findFeatured(id: string): Product | undefined {
  const product = getProduct(decodeURIComponent(id));
  return product && isFeatured(product) ? product : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = findFeatured(id);
  if (!product) return {};
  const codes = compatCodes(product);
  const models = product.fit.slice(0, 5).map((fit) => fit.model);
  const parts = [
    product.catch,
    codes.length > 0 ? `${codes.join("、")} 互換の${product.type}です` : product.type,
    models.length > 0 ? `適合車種：${models.join("、")}${product.fit.length > models.length ? " ほか" : ""}` : "",
  ];
  return pageMeta({
    title: `${product.maker} ${product.name}`,
    description: parts.filter(Boolean).join("。"),
    path: `/p/${encodeURIComponent(product.id)}`,
    image: imageUrl(product, "l"),
  });
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = findFeatured(id);
  if (!product) notFound();

  const prefs = await getPrefs("fast");
  const title = `${product.maker} ${product.name}`;
  const codes = compatCodes(product);
  const sameCode = products
    .filter((p) => p.id !== product.id && compatCodes(p).some((code) => codes.includes(code)))
    .sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)));
  const others = sameCode.slice(0, MAX_OTHERS);
  const ref = vehicleRef(prefs);
  const appearsIn = relatedFeatures({ productId: product.id }, 1);

  // 適合車種は、登録中の車種を先頭に出す
  const fitList = [...product.fit].sort((a, b) => Number(b.model === prefs.vehicle) - Number(a.model === prefs.vehicle));
  const fitChip = (fit: Fit) => {
      const detail = [fit.codes.join("・"), fit.note].filter(Boolean).join("、");
      return (
        <Link key={fit.model} href={`/v/${encodeURIComponent(fit.model)}`} className={fit.model === prefs.vehicle ? "chip primary" : "chip"}>
          {fit.model}
          {detail ? `（${detail}）` : ""}
        </Link>
      );
  };

  const fitBadge = ref ? <FitNotice level={fitLevel(product, ref)} vehicle={vehicleLabel(ref)} codes={codes} /> : null;

  const blocks: Record<BlockKey, ReactNode> = {
    details: null, // 下で、fit と others をタブにまとめて入れる

    // 回遊モードの冒頭：キャッチコピーと大きな写真・動画
    lead: (
      <section className="section">
        <p className="crumb">
          <Link href="/">トップ</Link>　›　<Link href="/c/battery">バイク用バッテリー</Link>　›　{product.name.split("(")[0]}
        </p>
        <div className="lead">
          <div>
            <p className="eyebrow red">{product.maker}</p>
            {product.catch && <p style={{ fontSize: 30, lineHeight: 1.5, fontWeight: 500 }}>{product.catch}</p>}
            <p className="note">{title}</p>
            <a href="#buy" className="pill">
              各モールで見る
            </a>
          </div>
          <div>
            <Placeholder label="商品の写真・動画" ratio="16 / 10" video />
          </div>
        </div>
      </section>
    ),

    buy: (
      <section id="buy" className="card buy">
        <div className="buy-media">
          {/* スマホでは横スライド、パソコンでは大きな写真と小さな写真の列 */}
          <MediaSlider>
            <ProductImage src={imageUrl(product, "l")} alt={title} />
            <Placeholder label="商品の写真（別の角度）" ratio="auto" />
            <Placeholder label="取り付けた写真" ratio="auto" />
            <Placeholder label="動画" ratio="auto" video />
          </MediaSlider>
          <div className="only-desktop">
            <ProductImage src={imageUrl(product, "l")} alt={title} />
            <div className="buy-thumbs">
              <Placeholder label="写真2" ratio="1 / 1" />
              <Placeholder label="取付写真" ratio="1 / 1" />
              <Placeholder label="動画" ratio="1 / 1" video />
            </div>
          </div>
        </div>
        <div className="buy-info">
          {prefs.mode === "fast" && (
            <p className="crumb">
              <Link href="/">トップ</Link>　›　<Link href="/c/battery">バイク用バッテリー</Link>
            </p>
          )}
          <p className="product-maker">{product.maker}</p>
          <h1 className="product-title">{product.name}</h1>
          {product.catch && <p className="pop">{product.catch}</p>}
          {fitBadge}
          <div id="buy-buttons">
            <MallButtons productId={product.id} variant="large" />
          </div>
          <p className="note">価格と在庫は各モールでご確認ください。</p>
          <div className="table-wrap">
            <table className="t spec" style={{ minWidth: 0 }}>
              <thead>
                <tr>
                  <th scope="col" style={{ width: "30%" }}>
                    項目
                  </th>
                  <th scope="col" style={{ width: "70%" }}>
                    内容
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">品番</th>
                  <td>{product.id}</td>
                </tr>
                <tr>
                  <th scope="row">互換型番</th>
                  <td>{codes.length > 0 ? codes.join("、") : "未取得"}</td>
                </tr>
                <tr>
                  <th scope="row">種類</th>
                  <td>{product.type}</td>
                </tr>
                <tr>
                  <th scope="row">JAN</th>
                  <td>{product.jan || "未取得"}</td>
                </tr>
                <tr>
                  <th scope="row">在庫の目安</th>
                  <td>{product.status || "未取得"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    ),

    gallery: (
      <section className="section">
        <div>
          <p className="eyebrow en">GALLERY</p>
          <h2 className="section-title">取り付けた様子</h2>
        </div>
        <SwipeRow>
          <Placeholder label="取付事例の写真" ratio="4 / 3" />
          <Placeholder label="取付事例の写真" ratio="4 / 3" />
          <Placeholder label="交換の動画" ratio="4 / 3" video />
        </SwipeRow>
      </section>
    ),

    fit: (
      <section className="section">
        <div>
          <p className="eyebrow en">FIT</p>
          <h2 className="section-title">適合車種</h2>
        </div>
        {product.fit.length > 0 ? (
          <>
            <div className="chips">
              {fitList.slice(0, MAX_FIT).map(fitChip)}
            </div>
            {fitList.length > MAX_FIT && (
              <details className="more-chips">
                <summary>ほかの{fitList.length - MAX_FIT}車種を表示</summary>
                <div className="chips">{fitList.slice(MAX_FIT).map(fitChip)}</div>
              </details>
            )}
            <p className="note">車名が同じでも、年式や仕様によって搭載バッテリーが異なる場合があります。いま付いているバッテリーの型番をご確認ください。</p>
          </>
        ) : (
          <p className="note">この商品には、適合車種の記載がありません。</p>
        )}
      </section>
    ),

    // この商品が出てくる特集があればそれを、なければバッテリーの特集を出す
    feature:
      appearsIn.length > 0 ? (
        <RelatedFeatures features={appearsIn} title="この商品が出てくる特集" />
      ) : (
        <RelatedFeatures features={relatedFeatures({ shelves: ["battery"] }, 1)} />
      ),

    others: (
      <section className="section">
        <div>
          <p className="eyebrow en">ALTERNATIVES</p>
          <h2 className="section-title">同じ型番で選べるほかの商品</h2>
        </div>
        {others.length > 0 ? (
          <div className="card" style={{ padding: "8px 16px" }}>
            <ShowMore kind="list" total={others.length}>
            <div className="table-wrap">
              <table className="t" style={{ minWidth: 420 }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "58%" }}>
                      商品
                    </th>
                    <th scope="col" style={{ width: "42%" }}>
                      モールで見る
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {others.map((other) => (
                    <tr key={other.id}>
                      <th scope="row">
                        <div className="row-product">
                          <ProductImage src={imageUrl(other)} alt="" />
                          <span>
                            {isFeatured(other) ? <Link href={`/p/${other.id}`}>{other.name}</Link> : other.name}
                            <br />
                            <span className="note">{other.maker}</span>
                          </span>
                        </div>
                      </th>
                      <td>
                        <MallButtons productId={other.id} variant="compact" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </ShowMore>
          </div>
        ) : (
          <p className="note">同じ型番の商品は、まだ登録されていません。</p>
        )}
        {sameCode.length > others.length && (
          <Link href={`/c/battery?q=${encodeURIComponent(codes[0])}`} className="more">
            同じ型番の {sameCode.length}点をすべて見る
          </Link>
        )}
      </section>
    ),
  };

  // 適合車種と同じ型番の商品：スマホではタブで切り替え、パソコンでは続けて見せる。先に出す方はモードで変える。
  const detailTabs = [
    { key: "fit", label: `適合車種（${product.fit.length}）`, content: blocks.fit },
    { key: "others", label: `同じ型番の商品（${sameCode.length}）`, content: blocks.others },
  ];
  blocks.details = <Tabs mobileOnly ariaLabel="商品のくわしい情報" tabs={prefs.mode === "fast" ? [detailTabs[1], detailTabs[0]] : detailTabs} />;

  // スマホ用の目次：いまのモードの並び順のまま、見出しのある部品だけを出す
  const indexItems = ORDER[prefs.mode].filter((key) => INDEX_LABELS[key]).map((key) => ({ id: `sec-${key}`, label: INDEX_LABELS[key]! }));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "消耗品・交換パーツ", path: "/g/consumables" }, { name: "バイク用バッテリー", path: "/c/battery" }, { name: title }])} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main">
        {ORDER[prefs.mode].map((key) => (
          <div key={key} id={`sec-${key}`} className="sec">
            {blocks[key]}
          </div>
        ))}
      </main>
      <StickyCta hideWhen="buy-buttons">
        <span className="cta-title">
          {product.maker} {product.name.split("(")[0]}
        </span>
        <MallButtons productId={product.id} />
      </StickyCta>
      <Footer />
    </div>
  );
}
