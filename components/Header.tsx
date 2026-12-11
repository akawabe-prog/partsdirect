import Link from "next/link";
import ModeToggle from "./ModeToggle";
import VehiclePicker from "./VehiclePicker";
import { GROUPS } from "@/lib/catalog";
import type { Prefs } from "@/lib/prefs";

/** 全ページ共通のヘッダー。検索と車種の登録は、どのモードでも同じ位置に置く。 */
export default function Header({ prefs }: { prefs: Prefs }) {
  const vehicleHref = prefs.vehicle ? `/v/${encodeURIComponent(prefs.vehicle)}` : "/v";
  return (
    <header className="site-header">
      <div className="container header-main">
        <Link href="/" className="logo">
          <img src="/logo.png" alt="Parts Direct" />
        </Link>
        <form role="search" action="/search" className="search">
          <label className="vh" htmlFor="q">
            キーワード・型番・車種名で検索
          </label>
          <input id="q" name="q" type="search" placeholder="キーワード・型番・車種名（例：YTX4L-BS）" />
          <button type="submit">検索</button>
        </form>
        <Link href="/#ai" className="ai-button">
          相談して探す
        </Link>
        <VehiclePicker current={prefs.vehicle} currentCode={prefs.vehicleCode} />
        <ModeToggle mode={prefs.mode} />
      </div>
      <nav aria-label="カテゴリ" className="site-nav">
        <div className="container nav-inner">
          {GROUPS.map((group) => (
            <Link key={group.slug} href={`/g/${group.slug}`}>
              {group.name}
            </Link>
          ))}
          <span className="nav-gap" aria-hidden="true" />
          <Link href="/f">特集</Link>
          <Link href={vehicleHref}>車種から</Link>
          <Link href="/b">ブランドから</Link>
          <Link href="/t/battery-replace">作業・症状から</Link>
          <Link href="/about">パーツダイレクトとは</Link>
        </div>
      </nav>
    </header>
  );
}
