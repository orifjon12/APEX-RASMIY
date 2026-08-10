// Backend sozlamalari. .env dagi qiymatlarni o'qiydi va tekshiradi.
//
// Bu yagona joy — kodning boshqa hech qayerida process.env to'g'ridan-to'g'ri
// o'qilmasin. Shunda qaysi o'zgaruvchi kerakligini bitta fayldan bilib olasiz.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// src/config/env.js -> backend/
const backendRoot = path.resolve(here, "..", "..");

// Railway'da o'zgaruvchilar tizim darajasida beriladi, lokalda esa .env faylida.
// Kichik yuklovchi — tashqi kutubxona (dotenv) kerak emas.
function loadEnvFile() {
  const file = path.join(backendRoot, ".env");
  if (!fs.existsSync(file)) return;

  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    // Tizim o'zgaruvchisi ustunroq — uni bosib ketmaymiz
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

const isProduction = process.env.NODE_ENV === "production";

// Vergul bilan ajratilgan ro'yxatni massivga aylantiradi
function list(value) {
  return String(value || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, "")) // oxiridagi "/" ni olib tashlaymiz
    .filter(Boolean);
}

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 4000,

  databaseUrl: process.env.DATABASE_URL || "",

  // Admin panel kirish ma'lumotlari
  adminUsername: process.env.ADMIN_USERNAME || "",
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
  authSecret: process.env.AUTH_SECRET || "",

  // CORS: qaysi frontend manzillariga ruxsat berilsin.
  // Bir nechta bo'lsa vergul bilan: "https://apex.uz,https://www.apex.uz"
  allowedOrigins: list(process.env.FRONTEND_URL || process.env.ALLOWED_ORIGINS),

  // Saytdan kelgan zayavkalar haqida xabar beradigan bot
  siteBotToken: process.env.TELEGRAM_BOT_TOKEN || "",
  siteChatId: process.env.TELEGRAM_CHAT_ID || "",

  // Buyurtma boti (alohida bot!)
  botToken: process.env.BOT_TOKEN || "",
  botAdminChatId: process.env.TELEGRAM_ADMIN_CHAT_ID || "",
  botWebhookUrl: (process.env.WEBHOOK_URL || "").replace(/\/+$/, ""),
  botWebhookSecret: process.env.BOT_WEBHOOK_SECRET || "",
};

// Bot yoqilganmi? Token bo'lmasa bot qismini butunlay o'tkazib yuboramiz —
// sayt API'si botsiz ham to'liq ishlayveradi.
export const botEnabled = Boolean(env.botToken && env.botAdminChatId);

// Server ishga tushishida bir marta chaqiriladi.
// Muhim qiymat yo'q bo'lsa — darrov va aniq xato beramiz, kechroq emas.
export function assertEnv() {
  const missing = [];

  if (!env.databaseUrl) missing.push("DATABASE_URL");
  if (!env.adminUsername) missing.push("ADMIN_USERNAME");
  if (!env.adminPasswordHash) missing.push("ADMIN_PASSWORD_HASH");
  if (!env.authSecret) missing.push("AUTH_SECRET");

  if (missing.length > 0) {
    throw new Error(
      `[env] Quyidagi o'zgaruvchilar yo'q: ${missing.join(", ")}\n` +
        "      backend/.env.example faylidan nusxa oling va to'ldiring."
    );
  }

  if (env.authSecret.length < 32) {
    throw new Error("[env] AUTH_SECRET kamida 32 ta belgidan iborat bo'lishi kerak.");
  }

  // FRONTEND_URL faqat CORS uchun kerak. Brauzer bu yerga to'g'ridan-to'g'ri
  // kelmagani uchun (Next.js proxy'si orqali keladi) usiz ham hammasi
  // ishlayveradi — shuning uchun serverni yiqitmaymiz, faqat ogohlantiramiz.
  //
  // Bu ataylab: birinchi deployda frontend domeni hali yaratilmagan bo'ladi.
  // Agar bu yerda xato "otsak", backend halqa bo'lib qayta ishga tushaverardi
  // va domen yaratishning ham iloji bo'lmasdi.
  if (isProduction && env.allowedOrigins.length === 0) {
    console.warn(
      "[env] FRONTEND_URL berilmagan — CORS hech qaysi tashqi manzilga ruxsat bermaydi.\n" +
        "      Sayt Next.js proxy'si orqali baribir ishlaydi, lekin frontend domeni\n" +
        "      tayyor bo'lgach FRONTEND_URL ni qo'shib qo'ying.\n" +
        "      Masalan: FRONTEND_URL=https://apex.up.railway.app"
    );
  }
}

// Bot ishga tushishidan oldingi tekshiruv
export function assertBotEnv() {
  const missing = [];

  if (!env.botToken) missing.push("BOT_TOKEN");
  if (!env.botAdminChatId) missing.push("TELEGRAM_ADMIN_CHAT_ID");
  if (!env.databaseUrl) missing.push("DATABASE_URL");

  if (missing.length > 0) {
    throw new Error(
      `[bot] .env da quyidagilar yo'q: ${missing.join(", ")}\n` +
        "      backend/.env.example faylidan nusxa oling va to'ldiring."
    );
  }
}
