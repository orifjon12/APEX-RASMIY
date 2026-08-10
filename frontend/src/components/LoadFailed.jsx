import Link from "next/link";

// Ma'lumot yuklanmaganda sahifa ichida ko'rsatiladigan xabar.
//
// Bu SERVER komponenti — HTML tayyor holda keladi, JavaScript kutilmaydi.
// Shuning uchun "qayta urinish" ham tugma emas, oddiy havola.
export default function LoadFailed({ message, retryHref = "/admin" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
        <svg
          className="h-7 w-7 text-rose-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m0 3.75h.008M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900">Ma'lumotni yuklab bo'lmadi</h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        {message || "Noma'lum xatolik yuz berdi."}
      </p>

      <Link href={retryHref} prefetch={false} className="btn-primary mt-6">
        Qaytadan urinish
      </Link>
    </div>
  );
}
