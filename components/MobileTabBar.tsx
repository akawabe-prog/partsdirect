"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { key: string; href: string; label: string; icon: string; match: (path: string) => boolean };

// アイコンは24pxの線画。path の d をそのまま持つ。
const ITEMS: Item[] = [
  { key: "home", href: "/", label: "ホーム", icon: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z", match: (path) => path === "/" },
  { key: "search", href: "/search", label: "さがす", icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4", match: (path) => path.startsWith("/search") || path.startsWith("/c/") || path.startsWith("/g/") },
  { key: "vehicle", href: "/v", label: "マイ車種", icon: "M5.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5.5 16.5l4-7h5l4 7M9.5 9.5L8 6H5M14 6h3", match: (path) => path.startsWith("/v") },
  { key: "ask", href: "/#ai", label: "相談", icon: "M4 5h16v11H9l-5 4z", match: () => false },
  { key: "feature", href: "/f", label: "特集", icon: "M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h8", match: (path) => path.startsWith("/f") || path.startsWith("/s/") },
];

/** スマホの画面下に固定するナビ。どのページからでも、主な入口へ1回で行ける。 */
export default function MobileTabBar() {
  const pathname = usePathname();
  const [vehicle, setVehicle] = useState<string | null>(null);

  // 登録した車種があれば、「マイ車種」はその車種のページへ進む。
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )pd_vehicle=([^;]+)/);
    setVehicle(m ? decodeURIComponent(m[1]) : null);
  }, [pathname]);

  return (
    <nav className="tabbar" aria-label="主なメニュー">
      {ITEMS.map((item) => {
        const href = item.key === "vehicle" && vehicle ? `/v/${encodeURIComponent(vehicle)}` : item.href;
        return (
          <Link key={item.key} href={href} aria-current={item.match(pathname) ? "page" : undefined}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={item.icon} />
            </svg>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
