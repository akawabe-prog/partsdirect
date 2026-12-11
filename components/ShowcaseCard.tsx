import MallButtons from "./MallButtons";
import ProductImage from "./ProductImage";
import { itemImage } from "@/lib/images";
import type { ShowcaseItem } from "@/lib/showcase";

/** バッテリー以外の売り場の商品カード。紹介ページはまだないので、モールへ直接進む。 */
export default function ShowcaseCard({ item, badge }: { item: ShowcaseItem; badge?: string }) {
  return (
    <article className="card product-card">
      {badge && <span className="badge">{badge}</span>}
      <ProductImage src={itemImage(item.id)} alt={item.name} />
      <p className="product-maker">{item.maker}</p>
      <h3 className="product-name">{item.name}</h3>
      {item.catch && <p className="pop">{item.catch}</p>}
      <MallButtons productId={item.id} />
    </article>
  );
}
