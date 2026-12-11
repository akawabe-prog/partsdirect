"use client";

import { useId, useState, type ReactNode } from "react";

export type TabItem = { key: string; label: string; content: ReactNode };

/**
 * タブで切り替えて見せる。縦に長くなる内容を、1つずつ表示して短くする。
 * mobileOnly を付けると、スマホだけタブになり、パソコンではすべてを続けて見せる。
 * 中身はどのタブもHTMLに入っているので、検索エンジンにも読める。
 */
export default function Tabs({ tabs, ariaLabel, mobileOnly = false, panelsClassName = "" }: { tabs: TabItem[]; ariaLabel: string; mobileOnly?: boolean; panelsClassName?: string }) {
  const id = useId();
  const [chosen, setChosen] = useState(tabs[0]?.key ?? "");
  if (tabs.length === 0) return null;
  if (tabs.length === 1) return <>{tabs[0].content}</>;
  // ページの内容が変わって、選んでいたタブがなくなったら先頭に戻す。
  const active = tabs.some((tab) => tab.key === chosen) ? chosen : tabs[0].key;

  return (
    <div className={mobileOnly ? "tabs mobile-only" : "tabs"}>
      <div className="tabs-list" role="tablist" aria-label={ariaLabel}>
        {tabs.map((tab) => (
          <button key={tab.key} type="button" role="tab" id={`${id}-tab-${tab.key}`} aria-selected={tab.key === active} aria-controls={`${id}-panel-${tab.key}`} onClick={() => setChosen(tab.key)}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className={`tabs-panels ${panelsClassName}`.trim()}>
        {tabs.map((tab) => (
          <div key={tab.key} role="tabpanel" id={`${id}-panel-${tab.key}`} aria-labelledby={`${id}-tab-${tab.key}`} className={tab.key === active ? "tabs-panel" : "tabs-panel is-hidden"}>
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
