import PageIndex from "@/components/PageIndex";
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Placeholder from "@/components/Placeholder";
import { getPrefs } from "@/lib/prefs";
import { listVehicles, products } from "@/lib/products";
import { breadcrumbLd, organizationLd, pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "パーツダイレクトとは",
  description: "DIYなバイク乗りを応援。合うものを確かめて、いつものモールで買えるお店、パーツダイレクトの紹介と会社概要です。",
  path: "/about",
});

// 会社概要は、楽天市場店とYahoo!ショッピング店の会社概要ページに載っている内容。設立年月は未確認。
const COMPANY: { label: string; value: string }[] = [
  { label: "会社名", value: "株式会社パーツダイレクト" },
  { label: "所在地", value: "〒581-0042 大阪府八尾市南木の本二丁目15番地" },
  { label: "代表者", value: "山本 和弥" },
  { label: "設立", value: "[設立年月]" },
  { label: "事業内容", value: "バイク・自転車・自動車のパーツ、用品、工具のインターネット販売" },
  { label: "グループ会社", value: "株式会社カスタムジャパン" },
  { label: "営業時間", value: "月〜土 10:00〜15:00（日・祝日は休業）" },
];

const PROMISES = [
  { title: "合うものだけを見せる", text: "車種を登録すると、適合車種に記載のある商品だけを表示します。", href: "/v", link: "車種から探す", photo: "車種を選ぶ様子の写真" },
  { title: "やり方まで届ける", text: "必要な部品と工具、交換の手順を1ページにまとめます。", href: "/t/battery-replace", link: "バッテリー交換の手順を見る", photo: "作業の写真・動画", video: true },
  { title: "たくさんの中から選べる", text: "定番ブランドから自社ブランドまで、同じ型番の商品を並べて比べられます。", href: "/c/battery", link: "バイク用バッテリーを見る", photo: "商品が並んだ写真" },
];

const STEPS = [
  { title: "車種を登録する", text: "ヘッダーの「車種を登録」から、お乗りの車種と型式を選びます。", href: "/v" },
  { title: "動画と読みもので確かめる", text: "選び方と交換の手順を見て、合うものを確かめます。", href: "/t/battery-replace" },
  { title: "いつものモールで買う", text: "楽天市場やYahoo!ショッピングの商品ページへ進んで購入します。", href: "/c/battery" },
];

const NEXT = [
  { title: "商品を探す", sub: "バイク用バッテリー", href: "/c/battery" },
  { title: "車種から探す", sub: "合うものだけを表示", href: "/v" },
  { title: "作業・症状から探す", sub: "バッテリーを交換する", href: "/t/battery-replace" },
  { title: "相談して探す", sub: "質問に答えて選ぶ", href: "/#ai" },
];

export default async function AboutPage() {
  const prefs = await getPrefs("browse");

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={organizationLd()} />
      <JsonLd data={breadcrumbLd([{ name: "パーツダイレクトとは" }])} />
      <Header prefs={prefs} />
      <PageIndex
        items={[
          { id: "promise", label: "私たちの約束" },
          { id: "how", label: "使い方" },
          { id: "company", label: "会社について" },
        ]}
      />
      <main className="container main">
        <section className="hero">
          <Placeholder label="キービジュアル（写真・動画）" className="cover" ratio="auto" />
          <div className="hero-panel">
            <p className="eyebrow red">ABOUT</p>
            <h1 className="hero-title">DIYなバイク乗りを応援。パーツをダイレクトに。</h1>
            <p>パーツダイレクトは、自分で整備やカスタムを楽しむ人のためのお店です。合うものを確かめて、いつものモールで買えます。</p>
          </div>
          <nav aria-label="このページの内容" className="hero-side">
            <p className="note">このページの内容</p>
            <a href="#promise">私たちの約束</a>
            <a href="#how">使い方</a>
            <a href="#company">会社について</a>
          </nav>
        </section>

        <div className="grid">
          <Link href="/#ai" className="card link-card">
            <span>
              <strong>相談して探す</strong>
              <span>質問に答えるだけで、合う商品が分かる</span>
            </span>
          </Link>
          <Link href="/v" className="card link-card">
            <span>
              <strong>車種から探す</strong>
              <span>{listVehicles().length}車種のバッテリーに対応</span>
            </span>
          </Link>
          <Link href="/t/battery-replace" className="card link-card">
            <span>
              <strong>作業・症状から探す</strong>
              <span>必要なものと手順をまとめて見る</span>
            </span>
          </Link>
        </div>

        <section id="promise" className="section">
          <div>
            <p className="eyebrow en">OUR PROMISE</p>
            <h2 className="section-title">私たちの約束</h2>
          </div>
          <div className="grid">
            {PROMISES.map((promise) => (
              <Link key={promise.title} href={promise.href} className="card tile">
                <Placeholder label={promise.photo} ratio="16 / 9" video={promise.video} />
                <span className="tile-body">
                  <strong>{promise.title}</strong>
                  <span>{promise.text}</span>
                  <span className="tile-link">{promise.link}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section id="how" className="section">
          <div>
            <p className="eyebrow en">HOW IT WORKS</p>
            <h2 className="section-title">使い方は3ステップ</h2>
          </div>
          <div className="grid">
            {STEPS.map((step, index) => (
              <Link key={step.title} href={step.href} className="card step-card">
                <span className="step-number">{index + 1}</span>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </Link>
            ))}
          </div>
          <p className="note">いまは、バイク用バッテリーの全商品（{products.length}点）と、タイヤやヘルメットなど12の売り場の代表的な商品を掲載しています。</p>
        </section>

        <section id="company" className="section">
          <div>
            <p className="eyebrow en">COMPANY</p>
            <h2 className="section-title">会社について</h2>
          </div>
          <div className="lead">
            <div>
              <p>パーツダイレクトは、プロの整備士向けにパーツを届けるカスタムジャパンのグループ会社です。プロの現場で選ばれている品ぞろえを、個人のお客さまにお届けしています。</p>
              <Placeholder label="社屋・倉庫の写真" ratio="16 / 10" />
            </div>
            <div className="card" style={{ padding: "8px 20px" }}>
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
                    {COMPANY.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        <td>{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div>
            <p className="eyebrow en">NEXT</p>
            <h2 className="section-title">次に見る</h2>
          </div>
          <div className="grid">
            {NEXT.map((item) => (
              <Link key={item.title} href={item.href} className="card link-card">
                <span>
                  <strong>{item.title}</strong>
                  <span>{item.sub}</span>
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
