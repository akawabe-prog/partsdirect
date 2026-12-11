"use client";

import { useState, type ReactNode } from "react";

// スマホで最初に見せる数。カードは2列で3段、長い一覧は15行、短い一覧は4行。（数は CSS の .show-more と合わせる）
const INITIAL = { cards: 6, rows: 15, list: 4 } as const;

/**
 * スマホで、長い並びを途中までにして「残りを表示」のボタンを出す。
 * パソコンでは最初から全部を見せる。隠している分もHTMLには入っている。
 */
export default function ShowMore({ kind, total, children }: { kind: keyof typeof INITIAL; total: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const rest = total - INITIAL[kind];
  if (rest <= 0) return <>{children}</>;

  return (
    <div className={`show-more ${kind} ${open ? "open" : "closed"}`}>
      {children}
      {!open && (
        <button type="button" className="show-more-button" onClick={() => setOpen(true)}>
          残りの{rest}点を表示
        </button>
      )}
    </div>
  );
}
