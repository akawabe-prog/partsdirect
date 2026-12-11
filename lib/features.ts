import { findSection } from "./catalog";
import { getProduct, isFeatured, type Product } from "./products";
import { showcaseItems, type ShowcaseItem } from "./showcase";

// 特集（雑誌のように読ませる記事）の内容。
// 文章と写真の説明は仮のもの。商品は、いま掲載しているデータの中から選んでいる。

/** 特集で紹介する商品。shelf は売り場（battery か、代表商品のある売り場）。 */
export type ToolRef = { shelf: string; id: string; note: string };

export type Chapter = { heading: string; body: string[]; photo: string; video?: boolean; tool?: ToolRef };

export type Feature = {
  slug: string;
  /** 号の中での通し番号。 */
  no: string;
  kicker: string;
  title: string;
  deck: string;
  /** 表紙の写真の説明。 */
  cover: string;
  intro: string;
  chapters: Chapter[];
  quote: string;
  gallery: string[];
  /** 特集の最後にまとめて並べる商品。 */
  tools: ToolRef[];
  /** 関連するページ。 */
  link: { href: string; title: string; label: string };
  /** 関係する乗り方（lib/scenes.ts の slug）。 */
  scenes: string[];
  /** 関係する作業（/t/ のページ名）。 */
  tasks: string[];
};

export const ISSUE = "2026 WINTER ISSUE";

const BMX4L: ToolRef = { shelf: "battery", id: "17160155", note: "YTX4L-BS 互換の密閉型。液入り充電済み" };
const GEL4L: ToolRef = { shelf: "battery", id: "PSB111", note: "YTX4L-BS、FTH4L-BS 互換のジェルタイプ" };
const CHARGER: ToolRef = { shelf: "battery", id: "28090038", note: "バッテリー充電器" };
const TR41: ToolRef = { shelf: "box", id: "29044382", note: "41Lのトップケース" };
const BB45: ToolRef = { shelf: "box", id: "27799925", note: "45Lの角型リアボックス" };
const INCOM: ToolRef = { shelf: "gadget", id: "29200245", note: "インカム" };
const HOLDER: ToolRef = { shelf: "gadget", id: "D79351", note: "工具なしで着脱できるスマートフォンホルダー" };
const DASH: ToolRef = { shelf: "gadget", id: "28002239", note: "スマホ連携のモニター。前後ドラレコつき" };
const JET: ToolRef = { shelf: "helmet", id: "041800007", note: "シールド付きのセミジェット" };
const BARLOCK: ToolRef = { shelf: "security", id: "27294147", note: "スクーター用のハンドルバーロック" };
const COVER: ToolRef = { shelf: "security", id: "BCM03", note: "バイクカバー（Mサイズ）" };
const TS600: ToolRef = { shelf: "tire", id: "13922158", note: "スクーター用のタイヤ" };

export const FEATURES: Feature[] = [
  {
    slug: "winter-start",
    no: "01",
    kicker: "冬じたく",
    title: "冬の朝、一発でかかるバイクに。",
    deck: "かかりが悪くなったら、それはバッテリーからの合図。見分け方から交換まで、週末のひと手間で済ませる冬じたく。",
    cover: "冬の朝、白い息とバイクの写真・動画",
    intro:
      "気温が下がると、バッテリーは本来の力を出しにくくなります。夏のあいだは問題なくかかっていたエンジンが、冬の朝だけ重たく回る。それは故障ではなく、替えどきの合図かもしれません。",
    chapters: [
      {
        heading: "合図を見逃さない",
        body: [
          "セルの回りが弱い。ライトが暗い。数日乗らないだけでかからない。どれか1つでも当てはまるなら、まず疑うのはバッテリーです。",
          "交換の目安は2〜3年と言われますが、乗り方や保管のしかたで大きく変わります。年数よりも、いまの症状を見てください。",
        ],
        photo: "セルボタンを押す手元の写真",
      },
      {
        heading: "型番さえ分かれば、迷わない",
        body: [
          "バッテリー選びで見るのは、本体に書かれた型番です。同じ型番か、互換の型番を選びます。",
          "同じ車名でも、年式や型式で型番が違うことがあります。車種を登録すると、候補をまとめて確かめられます。",
        ],
        photo: "バッテリー本体の型番が見える写真",
        tool: BMX4L,
      },
      {
        heading: "外す順番だけ、覚えておく",
        body: ["外すときはマイナスから。付けるときはプラスから。覚えるのはこれだけです。", "手順は、写真つきで1ページにまとめました。"],
        photo: "端子を外している手元の写真・動画",
        video: true,
        tool: GEL4L,
      },
      {
        heading: "乗らない季節の、もうひと手間",
        body: ["冬のあいだ乗る回数が減るなら、充電器をつないでおくのもひとつの手です。春の最初の1回に備えます。"],
        photo: "ガレージで充電しているバイクの写真",
        tool: CHARGER,
      },
    ],
    quote: "年数よりも、いまの症状を見る。",
    gallery: ["朝日とバイクの写真", "霜の降りたシートの写真", "走り出すライダーの写真"],
    tools: [BMX4L, GEL4L, CHARGER],
    link: { href: "/t/battery-replace", title: "バッテリーを交換する", label: "必要なものと手順を見る" },
    scenes: ["rain-winter"],
    tasks: ["battery-replace"],
  },
  {
    slug: "one-box-weekend",
    no: "02",
    kicker: "ツーリング",
    title: "週末、箱ひとつで遠くへ。",
    deck: "着替えも、おみやげも、雨具も。リアボックスがひとつあるだけで、行き先の選び方が変わります。",
    cover: "リアボックスを付けたバイクと海の写真・動画",
    intro:
      "荷物をどこに入れるか。ツーリングの計画は、じつはそこから始まります。背負えば肩がこる。くくり付ければ、ほどくたびに手間がかかる。箱がひとつあると、その悩みがまとめて軽くなります。",
    chapters: [
      {
        heading: "容量は、行き先で決める",
        body: ["日帰りか、泊まりか。持っていく荷物の量から、箱の大きさを決めます。ヘルメットが入るかどうかも、選ぶときの分かれ目です。"],
        photo: "箱にヘルメットを入れている写真",
        tool: TR41,
      },
      {
        heading: "四角い箱は、積みやすい",
        body: ["角型のボックスは、荷物をすき間なく詰められます。配達でもツーリングでも使える、道具らしい形です。"],
        photo: "角型のボックスに荷物を詰めている写真",
        tool: BB45,
      },
      {
        heading: "話しながら走ると、道が短くなる",
        body: ["インカムがあれば、走りながら次の休憩場所を決められます。ひとりの日は、音楽と道案内が旅の相棒になります。"],
        photo: "インカムを付けたヘルメットの写真・動画",
        video: true,
        tool: INCOM,
      },
      {
        heading: "地図は、目線の先に",
        body: ["スマートフォンをハンドルまわりに固定すれば、止まるたびに取り出さなくて済みます。"],
        photo: "ハンドルまわりの写真",
        tool: HOLDER,
      },
    ],
    quote: "箱がひとつあると、行き先の選び方が変わる。",
    gallery: ["海沿いの道とバイクの写真", "道の駅で休憩している写真", "夕暮れの帰り道の写真"],
    tools: [TR41, BB45, INCOM, HOLDER, DASH],
    link: { href: "/s/touring", title: "ツーリングの売り場", label: "リアボックスやインカムを見る" },
    scenes: ["touring", "camp"],
    tasks: [],
  },
  {
    slug: "everyday-ride",
    no: "03",
    kicker: "通勤・通学",
    title: "毎日の足を、整える。",
    deck: "いちばん長く付き合うのは、いつもの道。かぶるもの、守るもの、減るものを、ひとつずつ見直します。",
    cover: "朝の街を走るスクーターの写真・動画",
    intro:
      "週末のツーリングより、平日の15分。走った距離を足していくと、いちばん長いのは通勤や通学の道かもしれません。毎日のことだから、小さな不便が積み重なります。",
    chapters: [
      {
        heading: "かぶりやすさは、続けやすさ",
        body: ["毎日かぶるものだから、脱ぎかぶりのしやすさで選びます。シールドがあれば、風と雨をしのげます。"],
        photo: "ヘルメットをかぶるライダーの写真",
        tool: JET,
      },
      {
        heading: "停めているあいだを、守る",
        body: ["走っている時間より、駐輪場に置いている時間のほうが長い。ロックは、その時間のための道具です。"],
        photo: "駐輪場でロックを掛けている写真",
        tool: BARLOCK,
      },
      {
        heading: "雨とほこりから、遠ざける",
        body: ["屋根のない場所に停めるなら、カバーを1枚。サイズは車体に合わせて選びます。"],
        photo: "カバーを掛けたスクーターの写真",
        tool: COVER,
      },
      {
        heading: "減るものは、早めに",
        body: ["タイヤのすり減りに気づいたら、次の休みに交換を。雨の日の安心が変わります。"],
        photo: "スクーターのタイヤの写真・動画",
        video: true,
        tool: TS600,
      },
    ],
    quote: "いちばん長く付き合うのは、いつもの道。",
    gallery: ["信号待ちのスクーターの写真", "駅前の駐輪場の写真", "夕方の帰り道の写真"],
    tools: [JET, BARLOCK, COVER, TS600],
    link: { href: "/s/commute", title: "通勤・通学の売り場", label: "ヘルメットやロックを見る" },
    scenes: ["commute"],
    tasks: [],
  },
];

export function findFeature(slug: string): Feature | undefined {
  return FEATURES.find((feature) => feature.slug === slug);
}

/** 特集で紹介する商品を、表示に使える形にしたもの。 */
export type Tool = {
  id: string;
  maker: string;
  name: string;
  note: string;
  shelfName: string;
  /** 紹介ページがあればそこへ、なければ売り場へ。 */
  href: string;
  product?: Product;
  item?: ShowcaseItem;
};

/** 商品データから探す。データにない商品は null（特集には出さない）。 */
export function resolveTool(ref: ToolRef): Tool | null {
  if (ref.shelf === "battery") {
    const product = getProduct(ref.id);
    if (!product) return null;
    return { id: product.id, maker: product.maker, name: product.name, note: ref.note, shelfName: "バッテリー", href: isFeatured(product) ? `/p/${product.id}` : "/c/battery", product };
  }
  const item = showcaseItems(ref.shelf).find((entry) => entry.id === ref.id);
  if (!item) return null;
  return { id: item.id, maker: item.maker, name: item.name, note: ref.note, shelfName: findSection(ref.shelf)?.section.name ?? "", href: `/c/${ref.shelf}`, item };
}

/** 特集に出てくる商品（章の横に置くものと、最後にまとめるもの）。 */
function featureTools(feature: Feature): ToolRef[] {
  return [...feature.tools, ...feature.chapters.flatMap((chapter) => (chapter.tool ? [chapter.tool] : []))];
}

/** どのページに、どの特集を出すかを決める手がかり。分かるものだけ渡す。 */
export type FeatureQuery = { productId?: string; task?: string; scene?: string; shelves?: string[]; brand?: string };

/**
 * そのページに関係する特集を、関係の強い順に返す。
 * 特集に持たせたタグ（紹介している商品・売り場・ブランド、乗り方、作業）と突き合わせる。
 */
export function relatedFeatures(query: FeatureQuery, limit = 2): Feature[] {
  const scored = FEATURES.map((feature) => {
    const tools = featureTools(feature);
    let score = 0;
    if (query.productId && tools.some((tool) => tool.id === query.productId)) score += 4;
    if (query.task && feature.tasks.includes(query.task)) score += 3;
    if (query.scene && feature.scenes.includes(query.scene)) score += 3;
    if (query.shelves) score += 2 * new Set(tools.filter((tool) => query.shelves!.includes(tool.shelf)).map((tool) => tool.shelf)).size;
    if (query.brand && tools.some((tool) => resolveTool(tool)?.maker === query.brand)) score += 1;
    return { feature, score };
  });
  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.feature);
}
