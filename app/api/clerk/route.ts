import { reply } from "@/lib/clerk";
import type { ClerkState, ClerkStep } from "@/lib/clerk-types";
import { getPrefs, vehicleRef } from "@/lib/prefs";
import { getVehicle } from "@/lib/products";

// 店員ガイドの会話を1往復ぶん進める。商品データはサーバー側に置き、画面には返事だけを返す。

const STEPS: ClerkStep[] = ["need", "symptom", "vehicle", "vcode", "code", "battery", "maker", "result"];
const MAX_TEXT = 80;

const text = (value: unknown): string | null => (typeof value === "string" && value.length <= MAX_TEXT ? value : null);

function parseState(value: unknown): ClerkState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.step !== "string" || !STEPS.includes(raw.step as ClerkStep)) return null;
  const need = raw.need === "symptom" || raw.need === "replace" ? raw.need : null;
  const vehicle = text(raw.vehicle);
  // 車種は、商品データにあるものだけを受け付ける。
  const knownVehicle = vehicle && getVehicle(vehicle) ? vehicle : null;
  return {
    step: raw.step as ClerkStep,
    need,
    vehicle: knownVehicle,
    vcode: knownVehicle ? text(raw.vcode) : null,
    code: text(raw.code),
    maker: text(raw.maker),
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "リクエストの形式が正しくありません。" }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const state = parseState(raw.state);
  const input = (raw.input ?? {}) as Record<string, unknown>;
  const optionId = text(input.optionId) ?? undefined;
  const typed = text(input.text) ?? undefined;
  if (!state || (!optionId && !typed)) {
    return Response.json({ error: "リクエストの内容が正しくありません。" }, { status: 400 });
  }

  const prefs = await getPrefs("fast");
  const registered = vehicleRef(prefs);
  return Response.json(reply(state, { optionId, text: typed }, registered && getVehicle(registered.model) ? registered : null));
}
