import Link from "next/link";
import MallButtons from "./MallButtons";
import ProductImage from "./ProductImage";
import { imageUrl, isFeatured, type Product } from "@/lib/products";

/** 商品カード。主力の商品は紹介ページへ、そのほかはモールへ直接進む。 */
export default function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  return (
    <article className="card product-card">
      {badge && <span className="badge">{badge}</span>}
      <ProductImage src={imageUrl(product)} alt={product.name} />
      <p className="product-maker">{product.maker}</p>
      <h3 className="product-name">
        {isFeatured(product) ? <Link href={`/p/${product.id}`}>{product.name}</Link> : product.name}
      </h3>
      {product.catch && <p className="pop">{product.catch}</p>}
      <MallButtons productId={product.id} />
    </article>
  );
}
