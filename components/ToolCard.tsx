import Link from "next/link";
import MallButtons from "./MallButtons";
import ProductImage from "./ProductImage";
import type { Tool } from "@/lib/features";
import { itemImage } from "@/lib/images";

/** 特集の本文の横に置く、小さな商品の紹介。 */
export default function ToolCard({ tool }: { tool: Tool }) {
  return (
    <div className="tool-card">
      <ProductImage src={itemImage(tool.id)} alt="" />
      <div>
        <p className="tool-label">この場面の道具｜{tool.shelfName}</p>
        <p className="tool-name">
          <Link href={tool.href}>
            {tool.maker} {tool.name}
          </Link>
        </p>
        <p className="note">{tool.note}</p>
        <MallButtons productId={tool.id} variant="compact" />
      </div>
    </div>
  );
}
