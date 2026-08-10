// Backend API bilan gaplashadigan yagona joy (FAQAT SERVER TOMONDA).
//
// Bu fayl brauzerga tushmaydi: BACKEND_URL o'zgaruvchisi NEXT_PUBLIC_ emas,
// shuning uchun uni faqat Next.js serveri ko'radi. Brauzer esa har doim
// o'z domenidagi /api/... proxy'siga murojaat qiladi (src/app/api/).
//
// Nega shunday? Agar brauzer backend'ga to'g'ridan-to'g'ri borsa, sessiya
// cookie'si "uchinchi tomon" cookie'siga aylanadi — Safari uni butunlay
// bloklaydi, Chrome esa bloklashga o'tmoqda. Proxy orqali cookie birinchi
// tomon bo'lib qoladi va hamma brauzerda ishlaydi.

export const SESSION_COOKIE = "apex_session";

// Backend javob bermasa cheksiz kutib qolmaymiz
const TIMEOUT_MS = 15_000;

export function backendUrl() {
  const url = process.env.BACKEND_URL;

  if (!url) {
    throw new Error(
      "BACKEND_URL o'zgaruvchisi yo'q.\n" +
        "frontend/.env.local ga qo'shing, masalan: BACKEND_URL=\"http://localhost:4000\""
    );
  }

  return url.replace(/\/+$/, "");
}

// Backend'ga so'rov yuboradi.
//
// Qaytadi: { ok, status, data } — hech qachon HTTP status uchun xato
// "otmaydi". Xato faqat tarmoq uzilganda yoki timeout'da otiladi.
export async function backendFetch(path, options = {}) {
  const { method = "GET", body, token, forwardHeaders, signal } = options;

  const headers = { Accept: "application/json" };

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  // Mijozning haqiqiy IP'si — backend'dagi rate limiting shunga tayanadi.
  // Zanjir buzilmasligi uchun sarlavhani o'zgartirmay uzatamiz.
  if (forwardHeaders) {
    for (const name of ["x-forwarded-for", "x-real-ip", "cf-connecting-ip"]) {
      const value = forwardHeaders.get(name);
      if (value) headers[name] = value;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  // Chaqiruvchi o'z signalini bergan bo'lsa (masalan so'rov bekor qilindi)
  if (signal) signal.addEventListener("abort", () => controller.abort(), { once: true });

  try {
    const res = await fetch(`${backendUrl()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      // Backend'ning javobi har doim yangi bo'lsin
      cache: "no-store",
    });

    // Javob JSON bo'lmasligi mumkin (masalan 502 HTML sahifasi)
    const text = await res.text();
    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { ok: false, message: "Backend noto'g'ri javob qaytardi" };
      }
    }

    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}
