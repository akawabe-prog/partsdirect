import Placeholder from "./Placeholder";
import ProductImage from "./ProductImage";
import { itemImage } from "@/lib/images";
import { products, isFeatured } from "@/lib/products";
import { showcaseLead } from "@/lib/showcase";

/** 売り場の代表写真。商品データがあればその写真、なければ差し替え用の枠を出す。 */
export function sectionImageId(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  if (slug === "battery") return products.find(isFeatured)?.id;
  return showcaseLead(slug)?.id;
}

export default function SectionThumb({ slug, label }: { slug: string | undefined; label: string }) {
  const id = sectionImageId(slug);
  return id ? (
    <span className="tile-photo">
      <ProductImage src={itemImage(id)} alt="" />
    </span>
  ) : (
    <Placeholder label={label} ratio="16 / 10" />
  );
}
