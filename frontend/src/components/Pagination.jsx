import Link from "next/link";

// Sahifalar orasida yurish. Server komponent — oddiy havolalar.
export default function Pagination({ page, totalPages, total, perPage, params }) {
  if (totalPages <= 1) return null;

  // Joriy filtrlarni saqlab, faqat page ni almashtiradigan havola yasaymiz
  function hrefFor(target) {
    const sp = new URLSearchParams();

    for (const [key, value] of Object.entries(params || {})) {
      if (value) sp.set(key, String(value));
    }

    if (target > 1) sp.set("page", String(target));
    else sp.delete("page");

    const qs = sp.toString();
    return qs ? `/admin?${qs}` : "/admin";
  }

  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-sm text-slate-500">
        <span className="font-medium text-slate-700">
          {from}–{to}
        </span>{" "}
        / {total} ta zayavka
      </p>

      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className="btn-secondary">
            ← Oldingi
          </Link>
        ) : (
          <span className="btn-secondary pointer-events-none opacity-40">← Oldingi</span>
        )}

        <span className="px-2 text-sm text-slate-500">
          {page} / {totalPages}
        </span>

        {page < totalPages ? (
          <Link href={hrefFor(page + 1)} className="btn-secondary">
            Keyingi →
          </Link>
        ) : (
          <span className="btn-secondary pointer-events-none opacity-40">Keyingi →</span>
        )}
      </div>
    </div>
  );
}
