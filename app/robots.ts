import type { MetadataRoute } from "next";
import { absoluteUrl, INDEXABLE } from "@/lib/site";

// 環境変数 SITE_URL を、ビルド時ではなく表示のたびに読む。
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // 公開前（SITE_URL が未設定）は、すべてのページを巡回させない。
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
