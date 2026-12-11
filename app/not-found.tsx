import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { GROUPS } from "@/lib/catalog";
import { getPrefs } from "@/lib/prefs";

/** ページが見つからないときの案内。探し直せる入口を並べる。 */
export default async function NotFound() {
  const prefs = await getPrefs("fast");
  return (
    <div className={`page ${prefs.mode}`}>
      <Header prefs={prefs} />
      <main className="container main">
        <section className="section">
          <h1 className="page-title">ページが見つかりませんでした</h1>
          <p>URLが変わったか、商品の取り扱いが終わった可能性があります。上の検索欄か、下の入口から探してください。</p>
          <div className="chips">
            <Link href="/" className="chip primary">
              トップへ
            </Link>
            <Link href="/v" className="chip">
              車種から探す
            </Link>
            <Link href="/b" className="chip">
              ブランドから探す
            </Link>
            {GROUPS.map((group) => (
              <Link key={group.slug} href={`/g/${group.slug}`} className="chip">
                {group.name}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
