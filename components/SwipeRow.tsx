"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * 横に送って見る列。パソコンでは普通の並び、スマホでは横スクロールになる（見た目は CSS の .grid.swipe）。
 * 横に送れるときだけ、いまの位置を示す線と「横にスワイプ」の案内を下に出す。
 */
export default function SwipeRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ scrollable: false, start: 0, size: 100, moved: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const size = (el.clientWidth / el.scrollWidth) * 100;
      setState((previous) => ({
        scrollable: max > 8,
        start: max > 0 ? (el.scrollLeft / max) * (100 - size) : 0,
        size,
        moved: previous.moved || el.scrollLeft > 8,
      }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="swipe-wrap">
      <div ref={ref} className="grid swipe">
        {children}
      </div>
      {state.scrollable && (
        <div className="swipe-nav" aria-hidden="true">
          <span className="swipe-track">
            <span className="swipe-thumb" style={{ left: `${state.start}%`, width: `${state.size}%` }} />
          </span>
          {!state.moved && <span className="swipe-hint">横にスワイプ</span>}
        </div>
      )}
    </div>
  );
}
