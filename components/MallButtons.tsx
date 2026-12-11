import { mallLinks } from "@/lib/mall-links";

/** 各モールの商品ページへのボタン。compact は一覧の行で使う文字リンク。 */
export default function MallButtons({ productId, variant = "button" }: { productId: string; variant?: "button" | "compact" | "large" }) {
  const links = mallLinks(productId);
  return (
    <div className={`mall-buttons mall-${variant}`}>
      {links.map((link, index) =>
        link.href ? (
          <a
            key={link.mall}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={index === 0 ? "mall-link mall-primary" : "mall-link"}
          >
            {variant === "compact" ? link.label.replace("で見る", "") : link.label}
          </a>
        ) : (
          <span key={link.mall} className="mall-link mall-disabled" aria-disabled="true">
            {variant === "compact" ? "Amazon準備中" : link.label}
          </span>
        ),
      )}
    </div>
  );
}
