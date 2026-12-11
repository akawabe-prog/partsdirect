import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { getPrefs } from "@/lib/prefs";
import { breadcrumbLd, pageMeta } from "@/lib/site";
import { listVehicles, searchVehicles } from "@/lib/products";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const SHOWN = 60;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const raw = (await searchParams).q;
  const searched = Boolean((Array.isArray(raw) ? raw[0] : raw)?.trim());
  return pageMeta({
    title: "車種から探す",
    description: "車種を選ぶと、合うバイク用バッテリーの型番とおすすめの商品が分かります。車種名か型式で探せます。",
    path: "/v",
    // 車種名で探した結果のページは、検索エンジンに載せない。
    index: !searched,
  });
}

export default async function VehicleIndexPage({ searchParams }: Props) {
  const prefs = await getPrefs("fast");
  const query = await searchParams;
  const q = ((Array.isArray(query.q) ? query.q[0] : query.q) ?? "").trim().slice(0, 40);
  const total = listVehicles().length;
  const vehicles = searchVehicles(q, SHOWN);

  return (
    <div className={`page ${prefs.mode}`}>
      <JsonLd data={breadcrumbLd([{ name: "車種から探す" }])} />
      <Header prefs={prefs} />
      <main className="container main">
        <section className="section">
          <p className="crumb">
            <Link href="/">トップ</Link>　›　車種から探す
          </p>
          <h1 className="page-title">車種から探す</h1>
          <p className="note">バッテリーの適合車種に記載のある {total}車種から探せます。車種名は商品データの表記のままです。</p>
          <form action="/v" className="search" role="search" style={{ flex: "none", maxWidth: 560 }}>
            <label className="vh" htmlFor="vehicle-q">
              車種名か型式で探す
            </label>
            <input id="vehicle-q" name="q" type="search" defaultValue={q} placeholder="車種名か型式（例：シグナスX、AF62）" />
            <button type="submit">探す</button>
          </form>
        </section>
        <section className="section">
          <h2 className="section-title">{q ? `「${q}」に当てはまる車種` : "適合商品の多い車種"}</h2>
          {vehicles.length === 0 ? (
            <p>当てはまる車種が見つかりませんでした。別の書き方でお試しください。</p>
          ) : (
            <div className="grid">
              {vehicles.map((vehicle) => (
                <Link key={vehicle.key} href={`/v/${encodeURIComponent(vehicle.key)}`} className="card link-card">
                  <span>
                    <strong>{vehicle.model}</strong>
                    <span>
                      {vehicle.codes.length > 0 ? `${vehicle.codes.slice(0, 4).join("・")}${vehicle.codes.length > 4 ? " ほか" : ""}　／　` : ""}
                      バッテリー {vehicle.count}点
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          {vehicles.length === SHOWN && <p className="note">上位 {SHOWN}車種を表示しています。見つからないときは、車種名か型式で探してください。</p>}
        </section>
      </main>
      <Footer />
    </div>
  );
}
