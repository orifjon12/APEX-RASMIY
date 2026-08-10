"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LEAD_STATUSES } from "@/lib/labels";

// Qidiruv, status filtri va saralash. Holat URL parametrlarida saqlanadi —
// shunda sahifani yangilash yoki havolani ulashish ham ishlaydi.
export default function LeadFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const firstRender = useRef(true);

  // URL ni yangilash yordamchisi
  function pushParams(changes) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }

    // Filtr o'zgarsa har doim 1-sahifaga qaytamiz
    params.delete("page");

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  // Qidiruvni yozib bo'lgach 400ms kutamiz (har harfda so'rov yubormaslik uchun)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      pushParams({ q: query.trim() });
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const status = searchParams.get("status") || "";
  const sort = searchParams.get("sort") || "desc";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* Qidiruv */}
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z"
          />
        </svg>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ism yoki telefon bo'yicha qidirish..."
          aria-label="Qidirish"
          className="field py-2 pl-9 text-sm"
        />
      </div>

      {/* Status filtri */}
      <select
        value={status}
        onChange={(e) => pushParams({ status: e.target.value })}
        aria-label="Status bo'yicha filtr"
        className="field w-full py-2 text-sm sm:w-44"
      >
        <option value="">Barcha statuslar</option>
        {LEAD_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {/* Saralash */}
      <select
        value={sort}
        onChange={(e) => pushParams({ sort: e.target.value })}
        aria-label="Sana bo'yicha saralash"
        className="field w-full py-2 text-sm sm:w-44"
      >
        <option value="desc">Avval yangilari</option>
        <option value="asc">Avval eskilari</option>
      </select>

      {/* Yuklanmoqda belgisi */}
      <span
        className={`hidden text-xs text-slate-400 transition-opacity sm:inline ${
          isPending ? "opacity-100" : "opacity-0"
        }`}
      >
        Yuklanmoqda...
      </span>
    </div>
  );
}
