// Telefon raqamini EKRANDA ko'rsatish uchun — FRONTEND nusxasi.
//
// Bu yerda faqat ko'rinish bilan bog'liq mantiq bor: input maskasi va
// ro'yxatdagi chiroyli ko'rinish. Bazaga saqlash formati (normalizePhone)
// va validatsiya backend'da — mijoz brauzeridagi tekshiruvga ishonib
// bo'lmaydi, shuning uchun oxirgi so'z har doim serverniki.
//
// Juftligi: backend/src/lib/phone.js — extractDigits mantig'i bir xil
// bo'lishi kerak, birini o'zgartirsangiz ikkinchisini ham yangilang.

// Satrdan faqat 998'dan keyingi 9 ta raqamni ajratib oladi.
// Foydalanuvchi "+998", "998", "90..." — qaysi ko'rinishda yozsa ham ishlaydi.
export function extractDigits(value) {
  const raw = String(value || "");
  let digits = raw.replace(/\D/g, "");

  // Boshidagi "998" mamlakat kodini olib tashlaymiz.
  //
  // Diqqat: "998876655" — bu ham mamlakat kodi + 6 raqam, ham mahalliy
  // 99-887-66-55 raqami bo'lishi mumkin. Shuning uchun kodni faqat quyidagi
  // hollarda kesamiz:
  //   - raqamlar 9 tadan ko'p bo'lsa (demak kod ham, raqam ham bor), yoki
  //   - satr "+" bilan boshlansa (maska o'zi qo'yadigan "+998 " prefiksi).
  // Aks holda 998 bilan boshlanadigan mahalliy raqam buzilib ketardi.
  const hasPlus = raw.trim().startsWith("+");

  if (digits.startsWith("998") && (digits.length > 9 || hasPlus)) {
    digits = digits.slice(3);
  }

  // Maksimum 9 ta raqam (XX XXX XX XX)
  return digits.slice(0, 9);
}

// Input uchun maska: har bir bosishda "+998 90 123 45 67" ko'rinishiga keltiradi
export function formatPhone(value) {
  const d = extractDigits(value);

  if (d.length === 0) return "";

  let out = "+998 " + d.slice(0, 2);
  if (d.length > 2) out += " " + d.slice(2, 5);
  if (d.length > 5) out += " " + d.slice(5, 7);
  if (d.length > 7) out += " " + d.slice(7, 9);

  return out;
}

// Bazadan kelgan +998901234567 ni chiroyli ko'rsatish
export function displayPhone(value) {
  return formatPhone(value) || value || "";
}
