"use client";

import ErrorState from "@/components/ErrorState";

// Butun /admin bo'limi uchun xato chegarasi.
//
// Bu (panel)/layout.jsx yiqilganda ishga tushadi — masalan backend javob
// bermay qolganda. Ichki (panel)/error.jsx bunday xatoni ushlay olmaydi,
// chunki Next.js'da error.jsx o'z segmentidagi layout xatosini ushlamaydi.
export default function AdminError({ error, reset }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <ErrorState error={error} reset={reset} />
    </div>
  );
}
