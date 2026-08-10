"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updateStatus } from "@/app/admin/(panel)/actions";
import { LEAD_STATUSES } from "@/lib/labels";

// Statusni o'zgartirish. Tanlangan zahoti saqlanadi.
export default function StatusSelect({ id, current }) {
  const [state, formAction, isPending] = useActionState(updateStatus, null);
  const [value, setValue] = useState(current);
  const formRef = useRef(null);

  // Server javobidan keyin xabar 3 soniyadan keyin o'chsin
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (!state) return;

    setFlash(state);
    const timer = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  function handleChange(e) {
    setValue(e.target.value);
    // Tanlov o'zgarishi bilan formani yuboramiz
    formRef.current?.requestSubmit();
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="id" value={id} />

      <label htmlFor="status" className="label">
        Status
      </label>

      <select
        id="status"
        name="status"
        value={value}
        onChange={handleChange}
        disabled={isPending}
        className="field"
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {isPending && <p className="text-sm text-slate-400">Saqlanmoqda...</p>}

      {!isPending && flash && (
        <p className={`text-sm ${flash.ok ? "text-emerald-600" : "text-rose-600"}`}>
          {flash.message}
        </p>
      )}
    </form>
  );
}
