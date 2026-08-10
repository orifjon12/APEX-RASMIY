import bcrypt from "bcryptjs";
import { env } from "../config/env.js";

// Login va parolni .env dagi qiymatlar bilan solishtiradi.
// Parol kodda ham, bazada ham saqlanmaydi — faqat ADMIN_PASSWORD_HASH
// dagi bcrypt hash bilan tekshiriladi.
export async function verifyCredentials(username, password) {
  if (!env.adminUsername || !env.adminPasswordHash) {
    console.error("[auth] ADMIN_USERNAME yoki ADMIN_PASSWORD_HASH .env da yo'q");
    return false;
  }

  // Login noto'g'ri bo'lsa ham bcrypt.compare ni baribir chaqiramiz:
  // shunda javob vaqti bir xil bo'ladi (timing attack'dan himoya).
  const userOk = username === env.adminUsername;

  let passOk = false;
  try {
    passOk = await bcrypt.compare(password, env.adminPasswordHash);
  } catch (err) {
    // Hash noto'g'ri formatda bo'lsa bcrypt xato beradi
    console.error("[auth] ADMIN_PASSWORD_HASH noto'g'ri formatda:", err?.message || err);
    return false;
  }

  return userOk && passOk;
}
