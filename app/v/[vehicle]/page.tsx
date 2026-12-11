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
import RegisterVehicle from "@/components/RegisterVehicle";
import { relatedFeatures } from "@/lib/features";
import { getPrefs, type Prefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { fitInfo, getVehicle, imageUrl, isFeatured, vehicleLabel, type Product } from "@/lib/products";

type Props = {
  params: Promise<{ vehicle: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};
type BlockKey = "title" | "chart" | "categories" | "journal" | "feature";

const INDEX_LABELS: Partial<Record<BlockKey, string>> = { chart: "早見表", categories: "カテゴリ", journal: "読みもの", feature: "特集" };

const ORDER: Record<Prefs["mode"], BlockKey[]> = {
  fast: ["title", "chart", "categories", "journal", "feature"],
  browse: ["title", "journal", "chart", "categories", "feature"],
};

// いまデータがあるのはバッテリーだけ。ほかの行は「準備中」と表示する。
const OTHER_PARTS = ["タイヤ（前）", "タイヤ（後）", "プラグ", "エンジンオイル", "ブレーキパッド"];
const CATEGORIES = ["外装", "電装", "ハンドル回り", "足回り", "マフラー", "ブレーキ", "リアボックス"];
const MAX_GROUPS = 5;

function findVehicle(param: string) {
  // 日本語や「/」を含む車種名は、URLの中では符号化されている。
  let key = param;
  try {
    key = decodeURIComponent(param);
  } catch {
    // 符号化されていない文字列は、そのまま使う。
  }
  return getVehicle(key);
}

/** URLで指定された型式。その車種にない型式は無視する。 */
function pickCode(value: string | string[] | undefined, codes: string[]): string | null {
  const code = Array.isArray(value) ? value[0] : value;
  return code && codes.includes(code) ? code : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const vehicle = findVehicle((await params).vehicle);
  if (!vehicle) return {};
  const code = pickCode((await searchParams).code, vehicle.codes);
  const ref = { model: vehicle.key, code };
  const label = vehicleLabel(ref);
  const info = fitInfo(ref);
  const codes = info.groups.slice(0, 3).map((group) => group.code);
  const path = `/v/${encodeURIComponent(vehicle.key)}`;
  return pageMeta({
    title: `${label}のバッテリー・パーツ`,
    description: `${label}に合うバッテリー${codes.length > 0 ? `の型番（${codes.join("、")}）` : ""}と、おすすめの商品をまとめています。適合車種に記載のあるバッテリーは${info.batteries.length}点です。`,
    path: code ? `${path}?code=${encodeURIComponent(code)}` : path,
  });
}

function PickCell({ product }: { product: Product }) {
  const name = `${product.maker} ${product.name.split("(")[0]}`;
  return (
    <div className="row-product">
      <ProductImage src={imageUrl(product)} alt="" />
      <span>{isFeatured(product) ? <Link href={`/p/${product.id}`}>{name}</Link> : name}</span>
    </div>
  );
}

export default async function VehiclePage({ params, searchParams }: Props) {
  const vehicle = findVehicle((await params).vehicle);
  if (!vehicle) notFound();

  const prefs = await getPrefs("fast");
  const query = await searchParams;
  // URLに型式がなければ、マイ車種に登録した型式を使う。
  const code = pickCode(query.code, vehicle.codes) ?? (prefs.vehicle === vehicle.key ? pickCode(prefs.vehicleCode ?? undefined, vehicle.codes) : null);
  const ref = { model: vehicle.key, code };
  const info = fitInfo(ref);
  const label = vehicleLabel(ref);
  const path = `/v/${encodeURIComponent(vehicle.key)}`;
  const registered = prefs.vehicle === vehicle.key && prefs.vehicleCode === code;

  const crumb = (
    <p className="crumb">
      <Link href="/">トップ</Link>　›　<Link href="/v">車種から探す</Link>　›　{vehicle.model}
    </p>
  );
  const facts = (
    <>
      <p className="note">適合車種に記載のあるバッテリー {info.batteries.length}点</p>
      <RegisterVehicle model={vehicle.key} code={code} registered={registered} />
    </>
  );

  const blocks: Record<BlockKey, ReactNode> = {
    title:
      prefs.mode === "fast" ? (
        <section className="banner">
          <Placeholder label="車両の写真・動画" className="cover" ratio="auto" />
          <div className="banner-panel">
            {crumb}
            <h1 className="page-title">{label}のパーツ</h1>
            {facts}
          </div>
        </section>
      ) : (
        <section className="section">
          {crumb}
          <div className="lead">
            <div>
              <p className="eyebrow red">車種から探す</p>
              <h1 className="page-title">{label}のパーツ</h1>
              <p>消耗品の交換から、積載や快適装備まで。この車種に合うものをまとめました。</p>
              {facts}
            </div>
            <div>
              <Placeholder label="車両の写真・動画" ratio="16 / 10" video />
            </div>
          </div>
        </section>
      ),

    chart: (
      <section id="chart" className="fit-box">
        <div>
          <p className="eyebrow en">QUICK CHART</p>
          <h2 className="fit-title">交換パーツ早見表</h2>
        </div>
        {vehicle.codes.length > 1 && (
          <div>
            <p className="note">型式を選ぶと、合うバッテリーを絞り込めます。多くの車種では、車台番号のハイフンより前の部分が型式です。</p>
            <div className="chips">
              <Link href={`${path}#chart`} className={code === null ? "chip primary" : "chip"}>
                型式を選ばない
              </Link>
              {vehicle.codes.map((item) => (
                <Link key={item} href={`${path}?code=${encodeURIComponent(item)}#chart`} className={code === item ? "chip primary" : "chip"}>
                  {item}
                </Link>
              ))}
            </div>
          </div>
        )}
        {info.ambiguous && (
          <p className="fit-check">
            <span>
              {label}のバッテリーは、年式や仕様で型番が分かれます
              <small>いま付いているバッテリーと同じ型番の行を選んでください。型番は本体の側面や上面に書かれています。</small>
            </span>
          </p>
        )}
        <div className="table-wrap">
          <table className="t">
            <thead>
              <tr>
                <th scope="col" style={{ width: "16%" }}>
                  部品
                </th>
                <th scope="col" style={{ width: "24%" }}>
                  型番・サイズ
                </th>
                <th scope="col" style={{ width: "34%" }}>
                  おすすめ
                </th>
                <th scope="col" style={{ width: "26%" }}>
                  モールで見る
                </th>
              </tr>
            </thead>
            <tbody>
              {info.groups.slice(0, MAX_GROUPS).map((group) => (
                <tr key={group.code}>
                  <th scope="row">バッテリー</th>
                  <td>
                    <strong>{group.code} 互換</strong>
                    <br />
                    <Link href={`/c/battery?q=${encodeURIComponent(group.code)}`} className="note">
                      この型番の商品を見る
                    </Link>
                  </td>
                  <td>
                    <PickCell product={group.products[0]} />
                  </td>
                  <td>
                    <MallButtons productId={group.products[0].id} variant="compact" />
                  </td>
                </tr>
              ))}
              {info.groups.length === 0 && (
                <tr>
                  <th scope="row">バッテリー</th>
                  <td>
                    <span className="note">型番を読み取れませんでした</span>
                  </td>
                  <td>{info.batteries[0] ? <PickCell product={info.batteries[0]} /> : <span className="note">該当なし</span>}</td>
                  <td>{info.batteries[0] ? <MallButtons productId={info.batteries[0].id} variant="compact" /> : <span className="note">―</span>}</td>
                </tr>
              )}
              {OTHER_PARTS.map((part) => (
                <tr key={part} className="row-soon">
                  <th scope="row">{part}</th>
                  <td>
                    <span className="note">準備中</span>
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
        <p className="note only-mobile">{OTHER_PARTS.join("、")}は準備中です。</p>
        <p className="note">
          型番は、商品データの適合車種の記載から出しています。車名が同じでも、年式や仕様によって搭載バッテリーが異なる場合があります。価格と在庫は各モールでご確認ください。
        </p>
      </section>
    ),

    categories: (
      <section className="section">
        <div>
          <p className="eyebrow en">PRODUCTS</p>
          <h2 className="section-title">この車種に合うものをカテゴリから探す</h2>
        </div>
        <div className="chips">
          <Link href={`/c/battery?q=${encodeURIComponent(vehicle.key)}`} className="chip primary">
            バッテリー（{info.batteries.length}点）
          </Link>
          {CATEGORIES.map((name) => (
            <span key={name} className="chip soon" title="準備中">
              {name}
            </span>
          ))}
        </div>
      </section>
    ),

    feature: <RelatedFeatures features={relatedFeatures({ shelves: ["battery"], task: "battery-replace" }, 1)} />,

    journal: (
      <section className="section">
        <div>
          <p className="eyebrow en">JOURNAL</p>
          <h2 className="section-title">この車種の読みもの・動画</h2>
        </div>
        <div className="grid">
          <Link href="/t/battery-replace" className="card tile">
            <Placeholder label="交換の動画" ratio="16 / 9" video />
            <span className="tile-body">
              <strong>バッテリーを交換する</strong>
              <span>必要なもの一式と、5つの手順</span>
            </span>
          </Link>
          <div className="card tile">
            <Placeholder label="取付例の写真" ratio="16 / 9" />
            <span className="tile-body">
              <strong>リアボックスを取り付ける</strong>
              <span>準備中</span>
            </span>
          </div>
          <div className="card tile">
            <Placeholder label="カスタム事例の写真" ratio="16 / 9" />
            <span className="tile-body">
              <strong>オーナーのカスタム事例</strong>
              <span>準備中</span>
            </span>
          </div>
        </div>
      </section>
    ),
  };

  // スマホ用の目次：いまのモードの並び順のまま、見出しのある部品だけを出す
  const indexItems = ORDER[prefs.mode].filter((key) => INDEX_LABELS[key]).map((key) => ({ id: `sec-${key}`, label: INDEX_LABELS[key]! }));

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "車種から探す", path: "/v" }, { name: label }])} />
      <Header prefs={prefs} />
      <PageIndex items={indexItems} />
      <main className="container main">
        {ORDER[prefs.mode].map((key) => (
          <div key={key} id={`sec-${key}`} className="sec">
            {blocks[key]}
          </div>
        ))}
      </main>
      <StickyCta hideWhen="sec-chart">
        <a href="#sec-chart" className="cta-jump">
          バッテリーの早見表を見る
        </a>
      </StickyCta>
      <Footer />
    </div>
  );
}
