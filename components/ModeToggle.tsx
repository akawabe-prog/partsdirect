"use client";

import { useRouter } from "next/navigation";

type Mode = "fast" | "browse";

/** 表示モードの手動切り替え。選んだモードはブラウザに記憶する。 */
export default function ModeToggle({ mode }: { mode: Mode }) {
  const router = useRouter();

  const choose = (next: Mode) => {
    document.cookie = `pd_mode=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <div className="mode-toggle" role="group" aria-label="表示モード">
      <button type="button" aria-pressed={mode === "fast"} onClick={() => choose("fast")}>
        すぐ探す
      </button>
      <button type="button" aria-pressed={mode === "browse"} onClick={() => choose("browse")}>
        じっくり見る
      </button>
    </div>
  );
}
