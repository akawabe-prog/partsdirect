import data from "@/data/brands.json";
import { GROUPS } from "./catalog";
import { isBattery, products, type Product } from "./products";
import { showcaseItems, type ShowcaseItem } from "./showcase";

// ブランドから探すための集計。商品データ（バッテリーの全商品と、各売り場の代表的な商品）から作る。

export type BrandShelf = { slug: string; name: string; items: ShowcaseItem[] };

export type Brand = {
  name: string;
  /** 元データにある1行の紹介文。ないブランドもある。 */
  description: string;
  /** バッテリー以外の売り場の商品。 */
  shelves: BrandShelf[];
  /** バッテリーの売り場の商品（充電器なども含む）。 */
  batteries: Product[];
  count: number;
  /** 代表写真に使う商品の品番。 */
  imageId: string;
};

// 自社ブランドと正規代理店ブランド。一覧の先頭に出す。
export const FEATURED_BRANDS = ["SHAD", "TIMSUN", "モトボワットBB", "バッテリーマン", "ProSelect", "PFP", "ASMAX", "ProTOOLs", "eXs", "CustomJapan"];

const descriptions = data.brands as Record<string, string>;
let cache: Brand[] | null = null;

export function listBrands(): Brand[] {
  if (cache) return cache;
  const map = new Map<string, Brand>();
  const entry = (name: string, imageId: string) => {
    const current = map.get(name) ?? { name, description: descriptions[name] ?? "", shelves: [], batteries: [], count: 0, imageId };
    map.set(name, current);
    return current;
  };

  for (const group of GROUPS) {
    for (const section of group.sections) {
      if (!section.slug || section.slug === "battery") continue;
      for (const item of showcaseItems(section.slug)) {
        const brand = entry(item.maker, item.id);
        const shelf = brand.shelves.find((s) => s.slug === section.slug) ?? { slug: section.slug, name: section.name, items: [] };
        if (shelf.items.length === 0) brand.shelves.push(shelf);
        shelf.items.push(item);
        brand.count += 1;
      }
    }
  }
  // バッテリーは本体を先に並べる。
  for (const product of [...products].sort((a, b) => Number(isBattery(b)) - Number(isBattery(a)))) {
    const brand = entry(product.maker, product.id);
    brand.batteries.push(product);
    brand.count += 1;
  }

  // 商品の多い売り場を先に並べ、代表写真もそこから取る（例：SHAD はトップケース）。
  for (const brand of map.values()) {
    brand.shelves.sort((a, b) => b.items.length - a.items.length);
    const shelved = brand.shelves.reduce((sum, shelf) => sum + shelf.items.length, 0);
    if (brand.batteries.length > shelved) brand.imageId = brand.batteries[0].id;
    else if (brand.shelves[0]) brand.imageId = brand.shelves[0].items[0].id;
  }

  const rank = (brand: Brand) => (FEATURED_BRANDS.includes(brand.name) ? FEATURED_BRANDS.indexOf(brand.name) : FEATURED_BRANDS.length);
  cache = [...map.values()].sort((a, b) => rank(a) - rank(b) || b.count - a.count || a.name.localeCompare(b.name, "ja"));
  return cache;
}

export function getBrand(name: string): Brand | undefined {
  return listBrands().find((brand) => brand.name === name);
}

export const brandHref = (name: string) => `/b/${encodeURIComponent(name)}`;
