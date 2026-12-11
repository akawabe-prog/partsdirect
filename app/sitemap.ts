import type { MetadataRoute } from "next";
import { listBrands } from "@/lib/brands";
import { GROUPS, liveSections } from "@/lib/catalog";
import { FEATURES } from "@/lib/features";
import { isFeatured, listTypes, listVehicles, meta, products } from "@/lib/products";
import { SCENES } from "@/lib/scenes";
import { absoluteUrl } from "@/lib/site";

// 環境変数 SITE_URL を、ビルド時ではなく表示のたびに読む。
export const dynamic = "force-dynamic";

// 車種名は商品データの表記のままなので、複数の車種が1つになった長い名前は載せない。
const MAX_VEHICLE_NAME = 24;
const cleanVehicleName = (name: string) => name.length <= MAX_VEHICLE_NAME && name.split("/").length <= 2;
// 商品が少ないブランドのページは、内容が薄いので載せない（ページ自体は開ける）。
const MIN_BRAND_ITEMS = 3;

/** 検索エンジンに知らせるページの一覧。検索結果や絞り込みの組み合わせは入れない。 */
export default function sitemap(): MetadataRoute.Sitemap {
  const dataDate = meta.fetchedAt ? new Date(meta.fetchedAt) : undefined;
  const page = (path: string, lastModified?: Date) => ({ url: absoluteUrl(path), ...(lastModified ? { lastModified } : {}) });
  const liveGroups = GROUPS.filter((group) => liveSections(group).length > 0);

  return [
    page("/"),
    page("/about"),
    page("/v", dataDate),
    page("/b", dataDate),
    page("/t/battery-replace"),
    page("/f"),
    ...FEATURES.map((feature) => page(`/f/${feature.slug}`)),
    ...SCENES.map((scene) => page(`/s/${scene.slug}`)),
    ...liveGroups.map((group) => page(`/g/${group.slug}`, dataDate)),
    ...liveGroups.flatMap((group) => liveSections(group).map((section) => page(`/c/${section.slug}`, dataDate))),
    ...listTypes().map((type) => page(`/c/battery?type=${encodeURIComponent(type.name)}`, dataDate)),
    ...products.filter(isFeatured).map((product) => page(`/p/${encodeURIComponent(product.id)}`, dataDate)),
    ...listVehicles()
      .filter((vehicle) => cleanVehicleName(vehicle.key))
      .map((vehicle) => page(`/v/${encodeURIComponent(vehicle.key)}`, dataDate)),
    ...listBrands()
      .filter((brand) => brand.count >= MIN_BRAND_ITEMS)
      .map((brand) => page(`/b/${encodeURIComponent(brand.name)}`, dataDate)),
  ];
}
