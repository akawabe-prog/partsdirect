"use client";

import { useEffect, useRef, useState } from "react";

export type IndexItem = { id: string; label: string };

/**
 * スマホ用の、ページ内の目次。画面の上に貼り付き、いま読んでいる場所に印が付く。
 * 中身のない場所（そのページに出ていない部品）は、目次からも外す。
 */
export default function PageIndex({ items }: { items: IndexItem[] }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [present, setPresent] = useState<string[]>(items.map((item) => item.id));
  const ids = items.map((item) => item.id).join(",");

  useEffect(() => {
    const targets = ids
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null && el.offsetHeight > 0);
    setPresent(targets.map((el) => el.id));

    // 画面の上から3分の1の線を越えた、いちばん下の場所を「いま読んでいる場所」とする。
    const update = () => {
      const line = window.innerHeight / 3;
      let current = targets[0]?.id ?? "";
      for (const el of targets) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  // 印の付いた項目が、目次の中央に来るように横へ送る。
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const shown = items.filter((item) => present.includes(item.id));
  if (shown.length < 2) return null;

  return (
    <nav ref={navRef} className="page-index" aria-label="このページの目次">
      {shown.map((item) => (
        <a key={item.id} href={`#${item.id}`} aria-current={item.id === active}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
