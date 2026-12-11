"use client";

import { useRouter } from "next/navigation";
import { saveVehicle } from "./VehiclePicker";

/** 車種ページの「マイ車種に登録」ボタン。 */
export default function RegisterVehicle({ model, code, registered }: { model: string; code: string | null; registered: boolean }) {
  const router = useRouter();
  if (registered) return <p className="note">マイ車種に登録済みです。</p>;
  return (
    <button
      type="button"
      className="register-button"
      onClick={() => {
        saveVehicle(model, code);
        router.refresh();
      }}
    >
      {code ? `${model}（${code}）をマイ車種に登録` : `${model}をマイ車種に登録`}
    </button>
  );
}
