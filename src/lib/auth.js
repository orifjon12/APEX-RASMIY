// DIQQAT: bu fayl faqat server tomonda ishlatiladi (bcrypt + cookie).
// Middleware (Edge runtime) uchun lib/session.js dan foydalaning.
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
  verifySessionToken,
} from "./session";

// Login va parolni .env dagi qiymatlar bilan solishtiradi.
// Parol kodda emas — faqat ADMIN_PASSWORD_HASH dagi bcrypt hash bilan tekshiriladi.
export async function verifyCredentials(username, password) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUser || !expectedHash) {
    console.error("[auth] ADMIN_USERNAME yoki ADMIN_PASSWORD_HASH .env da yo'q");
    return false;
  }

  // Login noto'g'ri bo'lsa ham bcrypt.compare ni baribir chaqiramiz:
  // shunda javob vaqti bir xil bo'ladi (timing attack'dan himoya).
  const userOk = username === expectedUser;
  const passOk = await bcrypt.compare(password, expectedHash);

  return userOk && passOk;
}

// Sessiyani ochish — HTTP-only cookie ga JWT yozamiz
export async function createSession(username) {
  const token = await createSessionToken(username);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions);
}

// Sessiyani yopish
export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// Joriy sessiyani o'qish (yo'q bo'lsa null)
export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return await verifySessionToken(token);
}

// Sahifa/action boshida chaqiriladi: sessiya bo'lmasa login'ga uloqtiradi.
// Middleware'dan tashqari qo'shimcha himoya qatlami.
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
