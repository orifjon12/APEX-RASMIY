"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/client-api";
import { formatPhone } from "@/lib/phone";
import { STORE_TYPES } from "@/lib/labels";

// Yuborish tugmasi
function SubmitButton({ pending }) {
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? (
        <>
          <svg
            className="h-5 w-5 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          Yuborilmoqda...
        </>
      ) : (
        "Zayavka yuborish"
      )}
    </button>
  );
}

export default function LeadForm() {
  const [state, setState] = useState(null);
  const [pending, setPending] = useState(false);
  const [phone, setPhone] = useState("");

  // Telefon maskasi: har bosishda "+998 XX XXX XX XX" ko'rinishiga keltiramiz
  function handlePhoneChange(e) {
    setPhone(formatPhone(e.target.value));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Ikki marta yuborishdan himoya
    if (pending) return;

    setPending(true);
    setState(null);

    const form = new FormData(event.currentTarget);

    const res = await apiRequest("/leads", {
      body: {
        fullName: String(form.get("fullName") || ""),
        phone: String(form.get("phone") || ""),
        storeName: String(form.get("storeName") || ""),
        storeType: String(form.get("storeType") || ""),
        comment: String(form.get("comment") || ""),
        website: String(form.get("website") || ""), // honeypot
      },
    });

    setPending(false);

    if (res.ok) {
      // Muvaffaqiyat ekraniga o'tamiz — formani tozalash shart emas
      setState({ ok: true });
      return;
    }

    setState({
      ok: false,
      errors: res.data?.errors || {},
      message: res.data?.message || null,
    });
  }

  const errors = state?.errors || {};

  // Muvaffaqiyat ekrani
  if (state?.ok) {
    return (
      <div className="animate-fade-up py-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30">
            <svg
              className="h-6 w-6 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
        </div>

        <h3 className="mt-6 text-2xl font-bold text-slate-900">Rahmat! Tez orada bog'lanamiz</h3>

        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-slate-600">
          Zayavkangiz qabul qilindi. Mutaxassisimiz ish vaqtida siz bilan telefon orqali
          bog'lanadi.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Umumiy xato (rate limit yoki texnik xato) */}
      {state?.message && (
        <div
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {state.message}
        </div>
      )}

      {/* Honeypot — odamga ko'rinmaydi, faqat botlar to'ldiradi */}
      <div className="absolute -left-[9999px] top-0" aria-hidden="true">
        <label htmlFor="website">Veb-sayt (bu maydonni bo'sh qoldiring)</label>
        <input id="website" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Ism-familiya */}
      <div>
        <label htmlFor="fullName" className="label">
          Ism-familiya <span className="text-rose-500">*</span>
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Alisher Yusupov"
          className={`field ${errors.fullName ? "field-error" : ""}`}
          aria-invalid={errors.fullName ? "true" : "false"}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
        />
        {errors.fullName && (
          <p id="fullName-error" className="error-text">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* Telefon raqam — maska bilan */}
      <div>
        <label htmlFor="phone" className="label">
          Telefon raqam <span className="text-rose-500">*</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={phone}
          onChange={handlePhoneChange}
          placeholder="+998 90 123 45 67"
          className={`field ${errors.phone ? "field-error" : ""}`}
          aria-invalid={errors.phone ? "true" : "false"}
          aria-describedby={errors.phone ? "phone-error" : undefined}
        />
        {errors.phone && (
          <p id="phone-error" className="error-text">
            {errors.phone}
          </p>
        )}
      </div>

      {/* Do'kon nomi — majburiy emas */}
      <div>
        <label htmlFor="storeName" className="label">
          Do'kon nomi <span className="font-normal text-slate-400">(ixtiyoriy)</span>
        </label>
        <input
          id="storeName"
          name="storeName"
          type="text"
          placeholder="Baraka Market"
          className={`field ${errors.storeName ? "field-error" : ""}`}
        />
        {errors.storeName && <p className="error-text">{errors.storeName}</p>}
      </div>

      {/* Do'kon turi */}
      <div>
        <label htmlFor="storeType" className="label">
          Do'kon turi <span className="text-rose-500">*</span>
        </label>
        <select
          id="storeType"
          name="storeType"
          defaultValue=""
          className={`field ${errors.storeType ? "field-error" : ""}`}
          aria-invalid={errors.storeType ? "true" : "false"}
        >
          <option value="" disabled>
            Tanlang...
          </option>
          {STORE_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        {errors.storeType && <p className="error-text">{errors.storeType}</p>}
      </div>

      {/* Izoh */}
      <div>
        <label htmlFor="comment" className="label">
          Izoh <span className="font-normal text-slate-400">(ixtiyoriy)</span>
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={4}
          placeholder="Qanday savollaringiz bor? Nechta kassa/filial bor?"
          className={`field resize-y ${errors.comment ? "field-error" : ""}`}
        />
        {errors.comment && <p className="error-text">{errors.comment}</p>}
      </div>

      <SubmitButton pending={pending} />

      <p className="text-center text-xs text-slate-500">
        Zayavka yuborish orqali siz bilan bog'lanishimizga rozilik bildirasiz.
      </p>
    </form>
  );
}
