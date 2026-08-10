// Server komponentlari uchun API yordamchilari.
//
// Sahifa render bo'layotganda ma'lumot shu yerdan olinadi: Next.js serveri
// backend'ga to'g'ridan-to'g'ri boradi (o'z proxy'si orqali emas — ortiqcha
// bir marta borish-kelishning hojati yo'q).

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch, SESSION_COOKIE } from "./backend";

// Cookie'dagi JWT. Yo'q bo'lsa null.
export async function getSessionToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value || null;
}

// Himoyalangan sahifalar uchun GET.
//
// Token yo'q yoki backend 401 qaytarsa — login sahifasiga uloqtiramiz.
// Boshqa xatolarda xato "otiladi" va (panel)/error.jsx uni ushlaydi.
//
// allowMissing: true bo'lsa, 404 xato emas — null qaytadi (notFound() uchun).
export async function apiGet(path, { allowMissing = false } = {}) {
  const token = await getSessionToken();

  // Middleware ham tekshiradi, bu ikkinchi qatlam
  if (!token) redirect("/admin/login");

  const res = await backendFetch(path, { token });

  if (res.status === 401) {
    // Token eskirgan yoki soxta — cookie'ni tozalash login sahifasining ishi
    redirect("/admin/login");
  }

  if (allowMissing && res.status === 404) return null;

  if (!res.ok) {
    throw new Error(res.data?.message || `Backend xatosi (${res.status})`);
  }

  return res.data;
}

// apiGet ning "yiqilmaydigan" varianti: { data, error } qaytaradi.
//
// Nega kerak? Server komponentida xato "otilsa", Next.js error.jsx ni FAQAT
// brauzerda (gidratatsiyadan keyin) chizadi — serverdan bo'sh 500 sahifa
// ketadi. Foydalanuvchi bir zum oq ekran ko'radi, JS o'chiq bo'lsa esa
// umuman hech narsa ko'rmaydi.
//
// Shuning uchun kutilishi MUMKIN bo'lgan xatoni (backend o'chiq, baza
// javob bermayapti) shu yerda ushlab, sahifaning o'zida tushunarli xabar
// chizamiz — u serverdan tayyor HTML bo'lib keladi.
//
// 401 baribir login sahifasiga yo'naltiradi — bu xato emas, holat.
export async function apiGetSafe(path, options = {}) {
  try {
    const data = await apiGet(path, options);
    return { data, error: null };
  } catch (err) {
    // redirect() va notFound() maxsus xato "otadi" — ularni ushlab qolmaymiz,
    // aks holda yo'naltirish ishlamay qoladi.
    if (err?.digest?.startsWith?.("NEXT_")) throw err;

    console.error("[server-api]", path, err?.message || err);

    return {
      data: null,
      error:
        "Server bilan aloqa yo'q. Bir necha soniyadan keyin qaytadan urinib ko'ring.",
    };
  }
}
