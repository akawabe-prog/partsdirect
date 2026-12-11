"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type VehicleOption = { key: string; codes: string[]; count: number; needsCode: boolean };

const YEAR = 31536000;
const setCookie = (name: string, value: string | null) => {
  document.cookie = value ? `${name}=${encodeURIComponent(value)}; path=/; max-age=${YEAR}; samesite=lax` : `${name}=; path=/; max-age=0; samesite=lax`;
};

/** 車種の登録をブラウザに記憶する。ほかの部品（車種ページの登録ボタン）からも使う。 */
export function saveVehicle(model: string | null, code: string | null) {
  setCookie("pd_vehicle", model);
  setCookie("pd_vcode", model ? code : null);
}

/** 車種の登録。登録すると、全ページがその車種で絞り込まれる。型式で合う部品が変わる車種は、型式も聞く。 */
export default function VehiclePicker({ current, currentCode }: { current: string | null; currentCode: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [vehicles, setVehicles] = useState<VehicleOption[] | null>(null);
  const [picked, setPicked] = useState<VehicleOption | null>(null);

  // 開いているあいだだけ、入力に合わせて候補を取りに行く。
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/vehicles?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { vehicles: [] }))
        .then((body: { vehicles: VehicleOption[] }) => setVehicles(body.vehicles))
        .catch(() => undefined);
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const save = (model: string | null, code: string | null) => {
    saveVehicle(model, code);
    setOpen(false);
    setQuery("");
    setPicked(null);
    router.refresh();
  };

  const label = current ? `車種：${current}${currentCode ? `（${currentCode}）` : ""}` : "車種を登録";

  return (
    <div className="vehicle-picker">
      <button type="button" className="vehicle-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}
      </button>
      {open && picked && (
        <div className="vehicle-menu">
          <p className="vehicle-menu-title">{picked.key}の型式を選んでください。型式によって合うバッテリーが変わります。</p>
          {picked.codes.map((code) => (
            <button type="button" key={code} onClick={() => save(picked.key, code)}>
              {code}
            </button>
          ))}
          <button type="button" onClick={() => save(picked.key, null)}>
            分からない
          </button>
          <button type="button" className="vehicle-clear" onClick={() => setPicked(null)}>
            車種を選び直す
          </button>
        </div>
      )}
      {open && !picked && (
        <div className="vehicle-menu">
          <label className="vh" htmlFor="vehicle-search">
            車種名か型式で探す
          </label>
          <input id="vehicle-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="車種名か型式で探す" autoFocus />
          {vehicles === null && <p className="vehicle-menu-title">読み込み中…</p>}
          {vehicles?.length === 0 && <p className="vehicle-menu-title">見つかりませんでした</p>}
          {vehicles?.map((vehicle) => (
            <button
              type="button"
              key={vehicle.key}
              aria-pressed={vehicle.key === current}
              onClick={() => (vehicle.needsCode ? setPicked(vehicle) : save(vehicle.key, null))}
            >
              {vehicle.key}
              <span>{vehicle.codes.slice(0, 3).join("・")}</span>
            </button>
          ))}
          {current && (
            <button type="button" className="vehicle-clear" onClick={() => save(null, null)}>
              登録を外す
            </button>
          )}
        </div>
      )}
    </div>
  );
}
