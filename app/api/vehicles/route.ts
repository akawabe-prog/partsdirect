import { fitInfo, searchVehicles } from "@/lib/products";

// 車種の登録で使う検索。車種名か型式の一部から、適合商品の多い順に返す。
const LIMIT = 10;
const MAX_QUERY = 40;

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").slice(0, MAX_QUERY);
  const vehicles = searchVehicles(query, LIMIT).map((vehicle) => ({
    key: vehicle.key,
    codes: vehicle.codes,
    count: vehicle.count,
    // 型式によって合う型番が変わる車種だけ、登録のときに型式を聞く。
    needsCode: vehicle.codes.length > 1 && fitInfo({ model: vehicle.key, code: null }).ambiguous,
  }));
  return Response.json({ vehicles });
}
