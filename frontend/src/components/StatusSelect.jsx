"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/client-api";
import { LEAD_STATUSES } from "@/lib/labels";

// Statusni o'zgartirish. Tanlangan zahoti saqlanadi.
export default function StatusSelect({ id, current }) {
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [pending, setPending] = useState(false);
  const [flash, setFlash] = useState(null);

  // Xabar 3 soniyadan keyin o'chsin
  useEffect(() => {
    if (!flash) return;

    const timer = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function handleChange(event) {
    const next = event.target.value;
    const previous = value;

    setValue(next);
    setPending(true);
    setFlash(null);

    const res = await apiRequest(`/leads/${id}/status`, {
      method: "PATCH",
      body: { status: next },
    });

    setPending(false);

    if (!res.ok) {
      // Saqlanmadi — tanlovni eski holatiga qaytaramiz, aks holda ekranda
      // yangi status turaveradi va foydalanuvchi saqlandi deb o'ylaydi
      setValue(previous);
      setFlash({ ok: false, message: res.data?.message || "Saqlanmadi" });
      return;
    }

    setFlash({ ok: true, message: res.data?.message || "Status yangilandi" });

    // Sahifadagi nishon (badge) ham yangilansin
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <label htmlFor="status" className="label">
        Status
      </label>

      <select
        id="status"
        name="status"
        value={value}
        onChange={handleChange}
        disabled={pending}
        className="field"
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {pending && <p className="text-sm text-slate-400">Saqlanmoqda...</p>}

      {!pending && flash && (
        <p className={`text-sm ${flash.ok ? "text-emerald-600" : "text-rose-600"}`}>
          {flash.message}
        </p>
      )}
    </div>
  );
}
