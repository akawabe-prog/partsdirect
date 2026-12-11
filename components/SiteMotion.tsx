"use client";

import { useEffect, useState } from "react";

/**
 * サイト全体の動きを2つ受け持つ、小さな部品。全ページで1つだけ置く（app/layout.tsx）。
 *
 * 1. ページを移るあいだ、画面のいちばん上に細い線を伸ばす。
 * 2. スクロールして画面に入ってきた部分を、下からふわっと出す。
 *
 * 軽さのための決まり：
 * - ほかのライブラリは使わない。動かすのは transform と opacity だけ（見た目は globals.css）
 * - スクロールのたびの計算はしない（IntersectionObserver を1つだけ使う）
 * - 最初から画面に見えている部分には何もしない（表示を遅らせない）
 * - 隠す印（.reveal）を付けるのはこの処理自身。処理が動かなければ、何も隠れない
 * - 「動きを減らす」設定の端末では、2 は何もしない
 */
export default function SiteMotion() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  // はじめの挨拶を出し終えた印。ブラウザを閉じると消える（期限を付けないクッキー）。
  useEffect(() => {
    document.cookie = "pd_seen=1; path=/; samesite=lax";
  }, []);

  // 1. サイト内のリンクを押したら線を伸ばし、URLが変わったら（＝移り終わったら）消す。
  useEffect(() => {
    let poll: ReturnType<typeof setInterval> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      clearInterval(poll);
      clearTimeout(timer);
    };
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      // 別のサイトと、同じページ内の移動（#だけ違う）は対象外。
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      const from = location.href;
      stop();
      setState("loading");
      // 待っているあいだだけ、URLが変わったかを確かめる。
      poll = setInterval(() => {
        if (location.href === from) return;
        stop();
        setState("done");
        timer = setTimeout(() => setState("idle"), 400);
      }, 100);
      timer = setTimeout(() => {
        stop();
        setState("idle");
      }, 8000);
    };
    // Next.js のリンクが先に処理する前に受け取る。
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      stop();
    };
  }, []);

  // 2. 画面より下にある部分に印を付け、画面に入ったら出す。
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );

    let queued = false;
    const scan = () => {
      queued = false;
      const main = document.querySelector("main");
      if (!main) return;
      for (const el of main.children) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
          el.classList.add("reveal");
          io.observe(el);
        }
      }
    };
    scan();

    // ページを移ったときや、モードの切り替えで部品が入れ替わったときに、増えた分も対象にする。
    // 変化が続いても、確かめるのは1コマに1回だけ。
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return <div className={`route-progress ${state}`} aria-hidden="true" />;
}
