import type { Metadata } from "next";
import { cookies } from "next/headers";
import SiteMotion from "@/components/SiteMotion";
import { INDEXABLE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s｜${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // 公開前（SITE_URL が未設定）は、全ページを検索エンジンに載せない。
  ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // はじめの挨拶（ロゴのアニメーション）は、ブラウザを開いてから最初の1回だけ出す。
  // 出したかどうかは、ブラウザを閉じると消えるクッキー（pd_seen）で覚える。付けるのは SiteMotion。
  const firstVisit = !(await cookies()).has("pd_seen");

  return (
    <html lang="ja">
      <body>
        {/* ロゴと線。CSS だけで動き、約1.3秒で消える。操作はさえぎらない。 */}
        {firstVisit && (
          <div className="splash" aria-hidden="true">
            <img src="/logo.png" alt="" width={180} height={94} />
            <span className="splash-bar" />
          </div>
        )}
        <SiteMotion />
        {children}
      </body>
    </html>
  );
}
