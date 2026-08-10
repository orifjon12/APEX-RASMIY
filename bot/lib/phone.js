// O'zbekiston telefon raqamini normallashtirish.
//
// Eslatma: mantiq src/lib/phone.js bilan bir xil. Ikki nusxa turibdi,
// chunki sayt fayllari ESM (import/export), bot esa CommonJS (require).
// Birini o'zgartirsangiz, ikkinchisini ham yangilang.

function extractDigits(value) {
  const raw = String(value || "");
  let digits = raw.replace(/\D/g, "");

  // "998" mamlakat kodini faqat quyidagi hollarda kesamiz:
  //  - raqamlar 9 tadan ko'p bo'lsa, yoki
  //  - satr "+" bilan boshlansa.
  // Aks holda 998 bilan boshlanadigan mahalliy raqam buzilardi.
  const hasPlus = raw.trim().startsWith("+");

  if (digits.startsWith("998") && (digits.length > 9 || hasPlus)) {
    digits = digits.slice(3);
  }

  return digits.slice(0, 9);
}

// Bazaga saqlash uchun: +998901234567
function normalizePhone(value) {
  const d = extractDigits(value);
  return d.length === 9 ? `+998${d}` : "";
}

// Ekranda ko'rsatish uchun: +998 90 123 45 67
function displayPhone(value) {
  const d = extractDigits(value);
  if (d.length !== 9) return String(value || "");

  return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)}`;
}

function isValidPhone(value) {
  return extractDigits(value).length === 9;
}

module.exports = { extractDigits, normalizePhone, displayPhone, isValidPhone };
