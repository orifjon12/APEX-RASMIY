// ⚠️ KONTAKT MA'LUMOTLARI — bu yerni o'zingiznikiga almashtiring.
// Butun saytda faqat shu fayldan o'qiladi.

// Telefon raqamlar. Yangi raqam qo'shish uchun shu massivga qator qo'shing —
// footer va aloqa bloklarida avtomatik chiqadi.
//   display — ekranda ko'rinadigan matn
//   raw     — tel: havolasi uchun, bo'shliqsiz
// Birinchi raqam "asosiy" hisoblanadi: hero tugmasida o'sha ko'rinadi.
export const phones = [
  { display: "+998 94 980 06 16", raw: "+998949800616" },
  { display: "+998 50 804 22 25", raw: "+998508042225" },
];

export const site = {
  name: "APEX",
  tagline: "Do'kon boshqaruv tizimi",
  description:
    "Sotuvlar, ombor, narx yorliqlari va hisobotlar — do'koningizni bitta dasturdan boshqaring.",

  // Barcha raqamlar
  phones,

  // Asosiy raqam (qisqartma — kod bir joyda o'zgarmasin uchun qoldirildi)
  phone: phones[0].display,
  phoneRaw: phones[0].raw,

  // Telegram username (@ belgisisiz)
  telegram: "ACSEND_STORE",

  // Manzil
  address: "Toshkent sh., Chilonzor tumani, 1-uy",

  // Sayt manzili (SEO uchun). .env dan olinadi, bo'lmasa quyidagi qiymat.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://apex.uz",
};

// Telegram havolasi
export const telegramLink = `https://t.me/${site.telegram}`;
