/** 検索エンジン向けの構造化データ（JSON-LD）を出力する。 */
export default function JsonLd({ data }: { data: object }) {
  // 「<」を置き換えて、データの中の文字列で script タグが閉じられないようにする。
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
