import SwipeRow from "@/components/SwipeRow";
import StickyCta from "@/components/StickyCta";
import PageIndex from "@/components/PageIndex";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import RelatedFeatures from "@/components/RelatedFeatures";
import MallButtons from "@/components/MallButtons";
import Placeholder from "@/components/Placeholder";
import ProductImage from "@/components/ProductImage";
import { relatedFeatures } from "@/lib/features";
import { getPrefs, vehicleRef, type Prefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { fitInfo, imageUrl, isFeatured, listTypes, vehicleLabel } from "@/lib/products";

type Props = { params: Promise<{ task: string }> };
type BlockKey = "title" | "kit" | "steps" | "signs" | "feature" | "others";

const INDEX_LABELS: Partial<Record<BlockKey, string>> = { kit: "必要なもの", steps: "手順", signs: "替えどき", feature: "特集", others: "ほかの作業" };

const ORDER: Record<Prefs["mode"], BlockKey[]> = {
  fast: ["title", "kit", "steps", "signs", "feature", "others"],
  browse: ["title", "signs", "steps", "kit", "feature", "others"],
};

const STEPS = [
  { title: "バッテリーを出す", text: "シートやカバーを外します。" },
  { title: "端子を外す", text: "マイナス、プラスの順に外します。" },
  { title: "取り出す", text: "古いバッテリーを取り出します。" },
  { title: "端子を付ける", text: "新しいバッテリーを入れ、プラス、マイナスの順に付けます。" },
  { title: "始動を確かめる", text: "エンジンがかかれば完了です。" },
];
const SIGNS = [
  { title: "セルの回りが弱い", text: "エンジンがかかりにくく、セルの音に元気がないとき。", photo: "セルを回している写真" },
  { title: "ライトが暗い", text: "ライトやウインカーが、以前より暗く感じるとき。", photo: "ライトの写真" },
  { title: "しばらく乗らないとかからない", text: "数日あけただけで、かからなくなるとき。", photo: "停めてあるバイクの写真" },
];
// 工具は商品データがまだないため、「準備中」と表示する。
const CHARGER_TYPE = "バッテリー充電器・テスター";
const KIT_TOOLS = ["ドライバー・レンチ", "作業用手袋"];

export const metadata: Metadata = pageMeta({
  title: "バイクのバッテリー交換｜必要なものと5つの手順",
  description: "エンジンがかかりにくいときの見分け方、バイクのバッテリー交換に必要なもの一式、自分でできる5つの手順をまとめています。",
  path: "/t/battery-replace",
});

export default async function TaskPage({ params }: Props) {
  const { task } = await params;
  if (task !== "battery-replace") notFound();

  const prefs = await getPrefs("fast");
  const ref = vehicleRef(prefs);
  const info = ref ? fitInfo(ref) : null;
  const label = ref ? vehicleLabel(ref) : "";
  // 型番が1種類に決まる車種だけ、商品を名指しですすめる。
  const settled = info !== null && info.batteries.length > 0 && !info.ambiguous;
  const pick = settled ? info.batteries[0] : undefined;
  const code = settled ? info.groups[0]?.code : undefined;
  const chargerCount = listTypes().find((type) => type.name === CHARGER_TYPE)?.count ?? 0;

  const crumb = (
    <p className="crumb">
      <Link href="/">トップ</Link>　›　作業・症状から探す　›　バッテリーを交換する
    </p>
  );
  const vehicleNote = (
    <p className="note">{ref ? `マイ車種：${label}` : "車種を登録すると、合うバッテリーを表示します。"}</p>
  );

  const blocks: Record<BlockKey, ReactNode> = {
    title:
      prefs.mode === "fast" ? (
        <section className="banner">
          <Placeholder label="作業の写真・動画" className="cover" ratio="auto" />
          <div className="banner-panel">
            {crumb}
            <h1 className="page-title">バッテリーを交換する</h1>
            {vehicleNote}
          </div>
        </section>
      ) : (
        <section className="section">
          {crumb}
          <div className="lead">
            <div>
              <p className="eyebrow red">作業・症状から探す</p>
              <h1 className="page-title">バッテリーを交換する</h1>
              <p>エンジンのかかりが悪くなったら、バッテリーの替えどきかもしれません。見分け方と手順、必要なものをまとめました。</p>
              {vehicleNote}
            </div>
            <div>
              <Placeholder label="作業の動画" ratio="16 / 10" video />
            </div>
          </div>
        </section>
      ),

    // 必要なもの一式：CJの「本体／関連部品／整備用品」の区分をそのまま使う
    kit: (
      <section id="kit" className="fit-box">
        <div>
          <p className="eyebrow en">WHAT YOU NEED</p>
          <h2 className="fit-title">必要なもの一式</h2>
        </div>
        <div className="table-wrap">
          <table className="t">
            <thead>
              <tr>
                <th scope="col" style={{ width: "14%" }}>
                  役割
                </th>
                <th scope="col" style={{ width: "26%" }}>
                  必要なもの
                </th>
                <th scope="col" style={{ width: "34%" }}>
                  {ref ? `${label}に合う商品` : "商品"}
                </th>
                <th scope="col" style={{ width: "26%" }}>
                  モールで見る
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">本体</th>
                <td>
                  <strong>バッテリー{code ? `（${code} 互換）` : ""}</strong>
                </td>
                <td>
                  {pick ? (
                    <div className="row-product">
                      <ProductImage src={imageUrl(pick)} alt="" />
                      <span>{isFeatured(pick) ? <Link href={`/p/${pick.id}`}>{pick.maker} {pick.name.split("(")[0]}</Link> : `${pick.maker} ${pick.name.split("(")[0]}`}</span>
                    </div>
                  ) : info?.ambiguous && ref ? (
                    <Link href={`/v/${encodeURIComponent(ref.model)}`}>年式や仕様で型番が分かれます。型番ごとの候補を見る</Link>
                  ) : (
                    <Link href="/c/battery">{ref ? "合う商品が見つかりませんでした。一覧から探す" : "車種を登録するか、一覧から探す"}</Link>
                  )}
                </td>
                <td>{pick ? <MallButtons productId={pick.id} variant="compact" /> : <span className="note">―</span>}</td>
              </tr>
              <tr>
                <th scope="row">関連部品</th>
                <td>
                  <strong>{CHARGER_TYPE}</strong>
                </td>
                <td>
                  <Link href={`/c/battery?type=${encodeURIComponent(CHARGER_TYPE)}`}>一覧から選ぶ（{chargerCount}点）</Link>
                </td>
                <td>
                  <span className="note">―</span>
                </td>
              </tr>
              {KIT_TOOLS.map((need) => (
                <tr key={need}>
                  <th scope="row">工具</th>
                  <td>
                    <strong>{need}</strong>
                  </td>
                  <td>
                    <span className="note">準備中</span>
                  </td>
                  <td>
                    <span className="note">―</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">お持ちの工具は省いて、必要なものだけ各モールでお求めください。</p>
      </section>
    ),

    steps: (
      <section className="section">
        <div>
          <p className="eyebrow en">HOW TO</p>
          <h2 className="section-title">自分でできる、交換の5ステップ</h2>
        </div>
        <SwipeRow>
          {STEPS.map((step, index) => (
            <div key={step.title} className="step">
              <Placeholder label={`手順${index + 1}の写真`} ratio="4 / 3" video={index === STEPS.length - 1} />
              <h3>
                <span>{index + 1}</span>　{step.title}
              </h3>
              <p className="note">{step.text}</p>
            </div>
          ))}
        </SwipeRow>
      </section>
    ),

    signs: (
      <section className="section">
        <div>
          <p className="eyebrow en">SIGNS</p>
          <h2 className="section-title">こんな症状なら、替えどきのサイン</h2>
        </div>
        {prefs.mode === "fast" ? (
          <ul className="card sign-list">
            {SIGNS.map((sign) => (
              <li key={sign.title}>
                <strong>{sign.title}</strong>　{sign.text}
              </li>
            ))}
          </ul>
        ) : (
          <SwipeRow>
            {SIGNS.map((sign) => (
              <div key={sign.title} className="step">
                <Placeholder label={sign.photo} />
                <h3>{sign.title}</h3>
                <p>{sign.text}</p>
              </div>
            ))}
          </SwipeRow>
        )}
      </section>
    ),

    feature: <RelatedFeatures features={relatedFeatures({ task, shelves: ["battery"] }, 1)} />,

    others: (
      <section className="section">
        <div>
          <p className="eyebrow en">MORE</p>
          <h2 className="section-title">ほかの作業を探す</h2>
        </div>
        <div className="chips">
          {["オイルを交換する", "タイヤを替える", "パンクを直す"].map((name) => (
            <span key={name} className="chip soon" title="準備中">
              {name}
            </span>
          ))}
          <Link href="/c/battery" className="chip">
            バイク用バッテリーの選び方
          </Link>
        </div>
      </section>
    ),
  };

  // スマホ用の目次：いまのモードの並び順のまま、見出しのある部品だけを出す
  const indexItems = ORDER[prefs.mode].filter((key) => INDEX_LABELS[key]).map((key) => ({ id: `sec-${key}`, label: INDEX_LABELS[key]! }));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "バッテリーを交換する" }])} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main">
        {ORDER[prefs.mode].map((key) => (
          <div key={key} id={`sec-${key}`} className="sec">
            {blocks[key]}
          </div>
        ))}
      </main>
      <StickyCta hideWhen="sec-kit">
        <a href="#sec-kit" className="cta-jump">
          必要なもの一式を見る
        </a>
      </StickyCta>
      <Footer />
    </div>
  );
}
