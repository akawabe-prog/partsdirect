// 商品写真は保存せず、CJの画像配信を参照する。
export const IMAGE_BASE = "https://img.customjapan.net/items";

export function itemImage(id: string, size: "s" | "l" = "s"): string {
  return `${IMAGE_BASE}/${id}_${size === "s" ? "s" : "1"}.jpg`;
}
