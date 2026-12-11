"use client";

import { useEffect, useRef, useState } from "react";

/** 商品写真。読み込めたらふわっと出す。読み込めなかったときは、枠だけを表示する。 */
export default function ProductImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  // 読み込み中の印は、画面に出てから付ける（最初のHTMLには付けないので、スクリプトが動かなくても写真は見える）。
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ref.current && !ref.current.complete) setPending(true);
  }, []);

  if (failed) {
    return (
      <div className="product-image product-image-missing" role="img" aria-label={alt}>
        写真なし
      </div>
    );
  }
  return (
    <div className={pending ? "product-image is-loading" : "product-image"}>
      <img ref={ref} src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setPending(false)} onError={() => setFailed(true)} />
    </div>
  );
}
