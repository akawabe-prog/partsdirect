"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * スマホの画面下（固定ナビのすぐ上）に出す、そのページでいちばん押してほしいボタン。
 * 少し読み進めると現れ、同じ内容の場所（hideWhen の id）が画面に入っているあいだは引っ込む。
 */
export default function StickyCta({ hideWhen, children }: { hideWhen: string; children: ReactNode }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const rect = document.getElementById(hideWhen)?.getBoundingClientRect();
      const inView = rect ? rect.top < window.innerHeight - 120 && rect.bottom > 80 : false;
      setShow(window.scrollY > 200 && !inView);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [hideWhen]);

  return <div className={show ? "sticky-cta visible" : "sticky-cta"}>{children}</div>;
}
