"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/client-api";

// Admin uchun ichki eslatma. Mijoz buni ko'rmaydi.
export default function NoteEditor({ id, initialNote }) {
  const [note, setNote] = useState(initialNote || "");
  const [pending, setPending] = useState(false);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (!flash) return;

    const timer = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function handleSubmit(event) {
    event.preventDefault();

    setPending(true);
    setFlash(null);

    const res = await apiRequest(`/leads/${id}/note`, {
      method: "PATCH",
      body: { note },
    });

    setPending(false);
    setFlash({
      ok: res.ok,
      message: res.data?.message || (res.ok ? "Eslatma saqlandi" : "Saqlanmadi"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="note" className="label">
          Ichki eslatma
        </label>
        <textarea
          id="note"
          name="note"
          rows={5}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Masalan: 3 ta filiali bor, dushanba kuni qayta qo'ng'iroq qilish kerak..."
          className="field resize-y text-sm"
        />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary py-2 text-sm" disabled={pending}>
          {pending ? "Saqlanmoqda..." : "Saqlash"}
        </button>

        {!pending && flash && (
          <span className={`text-sm ${flash.ok ? "text-emerald-600" : "text-rose-600"}`}>
            {flash.message}
          </span>
        )}
      </div>
    </form>
  );
}
