"use client";

// Kutilmagan xato ekrani.
//
// Eng ko'p uchraydigan sabab: backend servisi javob bermayapti (deploy
// ketayotgan, baza uzilgan va h.k.). Foydalanuvchi oq ekran o'rniga
// tushunarli xabar va "qayta urinish" tugmasini ko'radi.
export default function ErrorState({ error, reset }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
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

      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Server bilan aloqa yo'q yoki so'rovda xatolik yuz berdi. Bir necha soniyadan keyin
        qaytadan urinib ko'ring.
      </p>

      {error?.message && (
        <p className="mt-3 break-words font-mono text-xs text-slate-400">{error.message}</p>
      )}

      <button type="button" onClick={reset} className="btn-primary mt-6">
        Qaytadan urinish
      </button>
    </div>
  );
}
