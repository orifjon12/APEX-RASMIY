// Enum qiymatlari va ularning o'zbekcha nomlari — BACKEND nusxasi.
//
// Bu yerda faqat serverga kerak bo'lgani turadi: validatsiya uchun qiymatlar
// ro'yxati va Telegram xabarlarida ishlatiladigan nomlar.
//
// Ranglar/CSS klasslari frontend/src/lib/labels.js da — ular serverga kerak emas.
// Ikkala fayl ham bir xil ENUM QIYMATLARIGA tayanadi (prisma/schema.prisma).
// Sxemaga yangi status qo'shsangiz, ikkala faylni ham yangilang.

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
  { value: "NEW", label: "Yangi" },
  { value: "CONTACTED", label: "Bog'landim" },
  { value: "NEGOTIATING", label: "Muzokara" },
  { value: "WON", label: "Sotildi" },
  { value: "LOST", label: "Rad etdi" },
];

export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((s) => s.value);

export function statusLabel(value) {
  return LEAD_STATUSES.find((s) => s.value === value)?.label || "Noma'lum";
}
