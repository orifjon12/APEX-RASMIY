// Enum qiymatlarining o'zbekcha nomlari va ranglari — FRONTEND nusxasi.
// Landing ham, admin ham shu yerdan oladi.
//
// Juftligi: backend/src/lib/labels.js. U yerda faqat qiymatlar ro'yxati
// (validatsiya uchun) va Telegram xabarlaridagi nomlar bor — CSS klasslari
// serverga kerak emas. Ikkalasi ham prisma/schema.prisma dagi enum'larga
// tayanadi: sxemaga yangi status qo'shsangiz, ikkala faylni ham yangilang.

export const STORE_TYPES = [
  { value: "GROCERY", label: "Oziq-ovqat" },
  { value: "CLOTHING", label: "Kiyim" },
  { value: "ELECTRONICS", label: "Texnika" },
  { value: "OTHER", label: "Boshqa" },
];

export const STORE_TYPE_VALUES = STORE_TYPES.map((t) => t.value);

export function storeTypeLabel(value) {
  return STORE_TYPES.find((t) => t.value === value)?.label || "Noma'lum";
}

export const LEAD_STATUSES = [
  { value: "NEW", label: "Yangi", className: "bg-blue-100 text-blue-800 ring-blue-200" },
  {
    value: "CONTACTED",
    label: "Bog'landim",
    className: "bg-amber-100 text-amber-800 ring-amber-200",
  },
  {
    value: "NEGOTIATING",
    label: "Muzokara",
    className: "bg-purple-100 text-purple-800 ring-purple-200",
  },
  {
    value: "WON",
    label: "Sotildi",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
  {
    value: "LOST",
    label: "Rad etdi",
    className: "bg-rose-100 text-rose-800 ring-rose-200",
  },
];

export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((s) => s.value);

export function statusLabel(value) {
  return LEAD_STATUSES.find((s) => s.value === value)?.label || "Noma'lum";
}

export function statusClassName(value) {
  return (
    LEAD_STATUSES.find((s) => s.value === value)?.className ||
    "bg-slate-100 text-slate-700 ring-slate-200"
  );
}

// Sanani o'zbekcha ko'rinishda formatlash
export function formatDate(date, withTime = true) {
  const d = new Date(date);
  const opts = { day: "2-digit", month: "2-digit", year: "numeric" };
  if (withTime) {
    opts.hour = "2-digit";
    opts.minute = "2-digit";
  }
  return new Intl.DateTimeFormat("uz-UZ", { ...opts, timeZone: "Asia/Tashkent" }).format(d);
}
