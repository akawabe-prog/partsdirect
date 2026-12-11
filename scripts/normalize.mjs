// CJの商品検索APIの1件（hit）を、このサイトが使う形に揃える。
// 価格など、ここに書いていない項目は取り込まない。

// 適合車種のテキストを、車種ごとに分ける。
//   "Dio(AF62/AF68)｜Today(AF61/AF67)" → [{ model: "Dio", codes: ["AF62", "AF68"] }, { model: "Today", codes: ["AF61", "AF67"] }]
// 元データには書き方がいくつかある：区切りが「｜」「、」「,」、行末の「※…」の注意書き、
// 年式の「[98-]」、括弧の中が型式ではなく別名や仕様のもの。年式や仕様は note に残す。
const OPEN = "(（[";
const CLOSE = ")）]";
const SEPARATORS = "｜|、,，";
const MAX_MODEL_LENGTH = 40;

function splitOutsideBrackets(text) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (OPEN.includes(ch)) depth += 1;
    else if (CLOSE.includes(ch)) depth = Math.max(0, depth - 1);
    if (depth === 0 && SEPARATORS.includes(ch)) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

// 括弧の外にある「※」以降は注意書きなので、その行の残りを外す。
function stripNote(line) {
  let depth = 0;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (OPEN.includes(ch)) depth += 1;
    else if (CLOSE.includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === "※" && depth === 0) return line.slice(0, i);
  }
  return line;
}

// 型式らしい文字列（英数字と記号だけ）かどうか。
const looksLikeCode = (value) => /^[A-Za-z0-9][A-Za-z0-9\-.]*$/.test(value);

function parseFitPart(part) {
  const notes = [];
  let model = part;
  let codes = [];

  // 年式：TDM850[98-] → model "TDM850"、note "98-"
  model = model.replace(/\[([^\]]*)\]/g, (_, years) => {
    if (years.trim()) notes.push(years.trim());
    return "";
  });

  // 末尾の括弧：型式なら codes、それ以外（別名・仕様）は note
  const m = model.match(/^(.*?)[(（]([^()（）]*)[)）]\s*$/);
  if (m) {
    model = m[1];
    for (const raw of m[2].split(/[\/／、,，]/)) {
      const [value, ...rest] = raw.split("※").map((s) => s.trim());
      if (looksLikeCode(value)) codes.push(value);
      else if (value) notes.push(value);
      notes.push(...rest.filter(Boolean));
    }
  }

  model = model.replace(/\s*etc\.?\s*$/i, "").trim();
  if (!model || model.length > MAX_MODEL_LENGTH) return null;
  codes = [...new Set(codes)];
  return notes.length > 0 ? { model, codes, note: notes.join("、") } : { model, codes };
}

export function parseFit(text) {
  if (!text || typeof text !== "string") return [];
  // 元データの改行は「\n」という2文字で入っている。
  const lines = text
    .split(/\\n|\r?\n/)
    .map((line) => stripNote(line).trim())
    .filter(Boolean);
  const merged = new Map();
  for (const part of lines.flatMap(splitOutsideBrackets)) {
    const fit = parseFitPart(part);
    if (!fit) continue;
    const existing = merged.get(fit.model);
    if (!existing) {
      merged.set(fit.model, fit);
      continue;
    }
    existing.codes = [...new Set([...existing.codes, ...fit.codes])];
    if (fit.note && fit.note !== existing.note) existing.note = existing.note ? `${existing.note}、${fit.note}` : fit.note;
  }
  return [...merged.values()];
}

const firstLabel = (value) => String(Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).split("||")[0];

/** APIの hit、またはすでに揃えた形の1件を受け取り、揃えた形で返す。使えない行は null。 */
export function normalize(hit) {
  if (!hit || typeof hit !== "object") return null;
  const id = hit.id ?? hit.objectID;
  if (id === undefined || id === null || !hit.name) return null;
  const alreadyNormalized = typeof hit.maker === "string";
  return {
    id: String(id),
    name: String(hit.name),
    maker: alreadyNormalized ? hit.maker : firstLabel(hit.maker?.facet),
    type: alreadyNormalized ? String(hit.type ?? "") : firstLabel(hit.category?.facet?.lvl2),
    catch: String(hit.catch ?? ""),
    jan: String(hit.jan ?? ""),
    fit: Array.isArray(hit.fit)
      ? hit.fit
          .filter((f) => f && f.model)
          .map((f) => ({ model: String(f.model), codes: (f.codes ?? []).map(String), ...(f.note ? { note: String(f.note) } : {}) }))
      : parseFit(hit.fit),
    status: typeof hit.status === "string" ? hit.status : String(hit.status?.txt ?? ""),
    nameComplete: true,
  };
}

/** いろいろな形の入力（APIの応答そのもの、hit の配列、{items:[...]}）から、商品の配列を取り出す。 */
export function collectHits(input) {
  if (Array.isArray(input)) return input.flatMap((entry) => (entry && (entry.results || entry.hits || entry.items) ? collectHits(entry) : [entry]));
  if (input && Array.isArray(input.results)) return input.results.flatMap((result) => result.hits ?? []);
  if (input && Array.isArray(input.hits)) return input.hits;
  if (input && Array.isArray(input.items)) return input.items;
  return [];
}
