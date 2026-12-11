// 売り場の構成：買い方別の6つの大カテゴリと、その下の48カテゴリ。
// slug があるカテゴリだけページがある。battery は全商品、そのほかは代表的な商品を掲載している。

export type Section = { name: string; slug?: string };
export type Group = { slug: string; name: string; lead: string; photo: string; sections: Section[] };

export const GROUPS: Group[] = [
  {
    slug: "consumables",
    name: "消耗品・交換パーツ",
    lead: "走れば減るものを、車種に合わせて。交換の手順もあわせて確かめられます。",
    photo: "整備中のバイクの写真・動画",
    sections: [
      { name: "タイヤ・チューブ", slug: "tire" },
      { name: "バッテリー", slug: "battery" },
      { name: "オイル", slug: "oil" },
      { name: "プラグ" },
      { name: "電球・ライト" },
      { name: "ブレーキ", slug: "brake" },
      { name: "チェーン・ベルト" },
      { name: "フィルタ・吸気" },
      { name: "ホース・ケーブル" },
      { name: "ワイパー・ウィンドウ" },
    ],
  },
  {
    slug: "custom",
    name: "補修・カスタムパーツ",
    lead: "壊れたところを直す。自分好みに変える。車種ごとのパーツを探せます。",
    photo: "カスタムしたバイクの写真・動画",
    sections: [
      { name: "外装・ボディ" },
      { name: "電装" },
      { name: "ハンドル回り", slug: "handle" },
      { name: "フレーム・サドル回り" },
      { name: "足回り・ホイール" },
      { name: "マフラー・排気", slug: "muffler" },
      { name: "エンジン・冷却" },
      { name: "変速・クランク・ペダル" },
      { name: "汎用部品" },
      { name: "純正部品" },
      { name: "トラック専用" },
    ],
  },
  {
    slug: "gear",
    name: "ギア・用品",
    lead: "ヘルメットからリアボックスまで。走る時間を快適にする用品です。",
    photo: "ライダーとバイクの写真・動画",
    sections: [
      { name: "ヘルメット", slug: "helmet" },
      { name: "ウェア・レイン", slug: "apparel" },
      { name: "ボックス・バッグ・カゴ", slug: "box" },
      { name: "ロック・カバー", slug: "security" },
      { name: "スマホ・インカム・ドラレコ", slug: "gadget" },
      { name: "ライト・ボトル" },
      { name: "子供乗せ・キッズ" },
      { name: "カー用品" },
    ],
  },
  {
    slug: "tools",
    name: "工具・メンテナンス",
    lead: "洗う、磨く、直す。自分で手を入れるための道具をそろえています。",
    photo: "ガレージで洗車している写真・動画",
    sections: [
      { name: "洗車・コーティング", slug: "wash" },
      { name: "ケミカル" },
      { name: "ハンドツール" },
      { name: "電動・エアツール" },
      { name: "加工・測定" },
      { name: "ガレージ用品・スタンド" },
      { name: "空気入れ・パンク修理" },
      { name: "作業別の整備用品" },
    ],
  },
  {
    slug: "mobility",
    name: "車両・電動モビリティ",
    lead: "電動キックボードや電動アシスト自転車。新しい移動の道具です。",
    photo: "電動キックボードで街を走る写真・動画",
    sections: [
      { name: "電動キックボード", slug: "vehicle" },
      { name: "電動アシスト自転車" },
      { name: "電動バイク" },
      { name: "自転車本体" },
      { name: "専用バッテリー・充電器" },
      { name: "専用パーツ・アクセサリー" },
    ],
  },
  {
    slug: "outdoor",
    name: "アウトドア・くらし",
    lead: "キャンプや作業、ふだんの暮らしで使うものです。",
    photo: "キャンプ場に停めたバイクの写真・動画",
    sections: [
      { name: "アウトドア・キャンプ" },
      { name: "作業服・安全靴" },
      { name: "農機具・園芸・除雪" },
      { name: "日用品・衛生" },
      { name: "業務用（店舗・物流・福祉）" },
    ],
  },
];

export function findGroup(slug: string): Group | undefined {
  return GROUPS.find((group) => group.slug === slug);
}

export function findSection(slug: string): { group: Group; section: Section } | undefined {
  for (const group of GROUPS) {
    const section = group.sections.find((item) => item.slug === slug);
    if (section) return { group, section };
  }
  return undefined;
}

export const liveSections = (group: Group) => group.sections.filter((section) => section.slug);
