"use client";

import { useActionState, useEffect, useState } from "react";
import { updateNote } from "@/app/admin/(panel)/actions";

// Admin uchun ichki eslatma. Mijoz buni ko'rmaydi.
export default function NoteEditor({ id, initialNote }) {
  const [state, formAction, isPending] = useActionState(updateNote, null);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (!state) return;

    setFlash(state);
    const timer = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={id} />

      <div>
        <label htmlFor="note" className="label">
          Ichki eslatma
        </label>
        <textarea
          id="note"
          name="note"
          rows={5}
          defaultValue={initialNote || ""}
          placeholder="Masalan: 3 ta filiali bor, dushanba kuni qayta qo'ng'iroq qilish kerak..."
          className="field resize-y text-sm"
        />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary py-2 text-sm" disabled={isPending}>
          {isPending ? "Saqlanmoqda..." : "Saqlash"}
        </button>

        {!isPending && flash && (
          <span className={`text-sm ${flash.ok ? "text-emerald-600" : "text-rose-600"}`}>
            {flash.message}
          </span>
        )}
      </div>
    </form>
  );
}
