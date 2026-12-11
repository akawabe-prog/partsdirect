// 乗り方（シーン）から探すための定義。写真は差し替え用の枠で、売り場の組み合わせは仮のもの。

export type Scene = {
  slug: string;
  title: string;
  lead: string;
  /** 冒頭の写真の説明。 */
  photo: string;
  /** 途中に並べる写真の説明。 */
  gallery: string[];
  /** この乗り方に関係する売り場（slug と、この場面での呼び方）。 */
  shelves: { slug: string; name: string }[];
};

export const SCENES: Scene[] = [
  {
    slug: "commute",
    title: "通勤・通学",
    lead: "毎日乗るから、かぶりやすさと盗難対策から。荷物が増える日はリアボックスが便利です。",
    photo: "街を走るスクーターの写真・動画",
    gallery: ["駐輪場に停めたスクーターの写真", "ヘルメットを手に持つライダーの写真", "リアボックスに荷物を入れる写真"],
    shelves: [
      { slug: "helmet", name: "ヘルメット" },
      { slug: "security", name: "ロック・カバー" },
      { slug: "box", name: "リアボックス" },
    ],
  },
  {
    slug: "touring",
    title: "ツーリング",
    lead: "荷物を積んで、仲間と話しながら走る。道案内と会話の道具で、1日がもっと楽になります。",
    photo: "峠道を走るバイクの写真・動画",
    gallery: ["海沿いを走るバイクの写真", "インカムを付けたヘルメットの写真", "休憩中のライダーとバイクの写真"],
    shelves: [
      { slug: "box", name: "リアボックス" },
      { slug: "gadget", name: "スマホ・インカム" },
      { slug: "tire", name: "タイヤ" },
    ],
  },
  {
    slug: "camp",
    title: "キャンプ",
    lead: "積める量が、行ける場所を決めます。大きなボックスと防水のバッグから。",
    photo: "荷物を積んだバイクとテントの写真・動画",
    gallery: ["キャンプ場に停めたバイクの写真", "荷物を固定している写真", "たき火とバイクの写真"],
    shelves: [
      { slug: "box", name: "ボックス・バッグ" },
      { slug: "apparel", name: "ウェア・バッグ" },
      { slug: "wash", name: "帰ってからの洗車" },
    ],
  },
  {
    slug: "rain-winter",
    title: "雨・冬の対策",
    lead: "寒い朝にエンジンがかからない、雨で体が冷える。季節の困りごとに備えます。",
    photo: "雨の日に走るバイクの写真・動画",
    gallery: ["冬の朝のバイクの写真", "カバーを掛けたバイクの写真", "防寒したライダーの写真"],
    shelves: [
      { slug: "apparel", name: "ウェア・防寒" },
      { slug: "battery", name: "バッテリー" },
      { slug: "security", name: "バイクカバー" },
    ],
  },
];

export function findScene(slug: string): Scene | undefined {
  return SCENES.find((scene) => scene.slug === slug);
}
