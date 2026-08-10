"use client";

import ErrorState from "@/components/ErrorState";

// Panel SAHIFALARIDAGI xatolar uchun. Panel karkasi (sarlavha, chiqish
// tugmasi) joyida qoladi, faqat kontent o'rniga xato ko'rsatiladi.
//
// Diqqat: bu chegara o'z segmentidagi layout.jsx xatosini USHLAMAYDI —
// Next.js shunday ishlaydi. Layout yiqilsa admin/error.jsx ishga tushadi.
export default function PanelError({ error, reset }) {
  return <ErrorState error={error} reset={reset} />;
}
