import Link from "next/link";
import MobileTabBar from "./MobileTabBar";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <strong>ご購入は各モール店で</strong>
        <span>楽天市場店　レビュー 4.58（10,089件）</span>
        <span>Yahoo!ショッピング店　レビュー 4.65（7,399件）</span>
      </div>
      <div className="footer-company">
        <div className="container footer-links">
          <Link href="/about">パーツダイレクトとは</Link>
          <Link href="/about#company">会社概要</Link>
          <Link href="/f">特集</Link>
          <Link href="/v">車種から探す</Link>
          <Link href="/b">ブランドから探す</Link>
          <Link href="/t/battery-replace">作業・症状から探す</Link>
          <span>株式会社パーツダイレクト　〒581-0042 大阪府八尾市南木の本二丁目15番地</span>
        </div>
      </div>
      <MobileTabBar />
    </footer>
  );
}
