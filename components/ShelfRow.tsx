import SwipeRow from "./SwipeRow";
import Link from "next/link";
import ProductCard from "./ProductCard";
import ShowcaseCard from "./ShowcaseCard";
import { isFeatured, products } from "@/lib/products";
import { showcaseItems } from "@/lib/showcase";

/** 売り場1つぶんの見出しと、代表的な商品の並び。大カテゴリと乗り方のページで使う。 */
export default function ShelfRow({ slug, name, limit = 4 }: { slug: string; name: string; limit?: number }) {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <p className="eyebrow en">ITEMS</p>
          <h2 className="section-title">{name}</h2>
        </div>
        <Link href={`/c/${slug}`} className="more">
          {name}をすべて見る
        </Link>
      </div>
      <SwipeRow>
        {slug === "battery"
          ? products
              .filter(isFeatured)
              .slice(0, limit)
              .map((product) => <ProductCard key={product.id} product={product} />)
          : showcaseItems(slug)
              .slice(0, limit)
              .map((item) => <ShowcaseCard key={item.id} item={item} />)}
      </SwipeRow>
    </section>
  );
}
