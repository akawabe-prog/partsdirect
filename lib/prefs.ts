import { cookies } from "next/headers";
import type { VehicleRef } from "./products";

export type Mode = "fast" | "browse";

export type Prefs = {
  /** 表示モード。訪問者が選んでいなければ、着地したページの種類で決める。 */
  mode: Mode;
  /** 登録した車種（車種名）。未登録なら null。 */
  vehicle: string | null;
  /** 登録した車種の型式。分からない・未登録なら null。 */
  vehicleCode: string | null;
};

export const MODE_COOKIE = "pd_mode";
export const VEHICLE_COOKIE = "pd_vehicle";
export const VEHICLE_CODE_COOKIE = "pd_vcode";

export async function getPrefs(defaultMode: Mode): Promise<Prefs> {
  const store = await cookies();
  const mode = store.get(MODE_COOKIE)?.value;
  const vehicle = store.get(VEHICLE_COOKIE)?.value;
  const vehicleCode = store.get(VEHICLE_CODE_COOKIE)?.value;
  return {
    mode: mode === "fast" || mode === "browse" ? mode : defaultMode,
    vehicle: vehicle ? decodeURIComponent(vehicle) : null,
    vehicleCode: vehicle && vehicleCode ? decodeURIComponent(vehicleCode) : null,
  };
}

/** 登録した車種を、適合の判定に使う形で返す。未登録なら null。 */
export function vehicleRef(prefs: Prefs): VehicleRef | null {
  return prefs.vehicle ? { model: prefs.vehicle, code: prefs.vehicleCode } : null;
}
