"use client";

import { useState } from "react";

const TABS = [
  { key: "shelves", label: "売り場" },
  { key: "scenes", label: "乗り方" },
  { key: "groups", label: "カテゴリ" },
  { key: "brands", label: "ブランド" },
];

/**
 * トップのスマホ表示で、4つの探し方（売り場・乗り方・カテゴリ・ブランド）を1か所で切り替える。
 * パソコンでは出さず、4つはそれぞれの場所に並んだままにする。
 * 切り替えは main の data-find を書き換えるだけで、表示の出し分けは CSS（globals.css の「探し方の切り替え」）が行う。
 */
export default function FindTabs() {
  const [active, setActive] = useState("shelves");

  const choose = (key: string) => {
    setActive(key);
    document.querySelector("main")?.setAttribute("data-find", key);
  };

  return (
    <div className="find-tabs">
      <h2 className="section-title">さがす</h2>
      <div className="tabs-list" role="tablist" aria-label="探し方">
        {TABS.map((tab) => (
          <button key={tab.key} type="button" role="tab" aria-selected={tab.key === active} onClick={() => choose(tab.key)}>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
