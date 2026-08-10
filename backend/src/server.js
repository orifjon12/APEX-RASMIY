// Backend serverni ishga tushirish nuqtasi.
//
// Bu yerda faqat: sozlamalarni tekshirish -> tinglashni boshlash ->
// webhook o'rnatish -> to'xtashni tartibli bajarish.
// Butun API mantiqi src/app.js va uning ostidagi papkalarda.

import { createApp } from "./app.js";
import { env, botEnabled, assertEnv } from "./config/env.js";
import { prisma } from "./db/prisma.js";
import { getBot } from "./bot/index.js";

// Sozlamalar to'liqmi? Yo'q bo'lsa hozirning o'zida aniq xato beramiz —
// so'rov kelganda emas.
try {
  assertEnv();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[server] APEX backend ishga tushdi: http://localhost:${env.port}`);
  console.log(`[server] Rejim: ${env.isProduction ? "production" : "development"}`);
  console.log(
    `[server] Ruxsat etilgan frontend: ${
      env.allowedOrigins.length > 0
        ? env.allowedOrigins.join(", ")
        : env.isProduction
          ? "(berilmagan — FRONTEND_URL qo'shing)"
          : "(lokal localhost:*)"
    }`
  );
  console.log(`[server] Bot: ${botEnabled ? "yoqilgan" : "o'chirilgan (BOT_TOKEN yo'q)"}`);
});

// ---------- Telegram webhook ----------
// Production'da server ko'tarilgach webhook'ni o'zi o'rnatadi — deploydan
// keyin qo'lda buyruq bajarish shart emas.
async function setupWebhook() {
  if (!botEnabled || !env.isProduction) return;

  if (!env.botWebhookUrl) {
    console.warn("[bot] WEBHOOK_URL berilmagan — webhook o'rnatilmadi.");
    return;
  }

  const url = `${env.botWebhookUrl}/api/bot`;

  try {
    await getBot().api.setWebhook(url, {
      secret_token: env.botWebhookSecret || undefined,
      drop_pending_updates: false,
    });
    console.log(`[bot] Webhook o'rnatildi: ${url}`);
  } catch (err) {
    // Webhook o'rnatilmasa ham sayt API'si ishlayveradi — serverni yiqitmaymiz
    console.error("[bot] webhook o'rnatilmadi:", err?.message || err);
  }
}

setupWebhook();

// ---------- Tartibli to'xtash ----------
// Railway konteynerni to'xtatayotganda SIGTERM yuboradi. Ochiq so'rovlarni
// tugatib, bazadan uzilib chiqamiz — "yarim yozilgan" yozuv qolmasligi uchun.
let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`[server] ${signal} keldi — to'xtatilmoqda...`);

  // 10 soniyada tugamasa majburan chiqamiz
  const force = setTimeout(() => {
    console.error("[server] tartibli to'xtash cho'zilib ketdi — majburan chiqamiz");
    process.exit(1);
  }, 10_000);
  force.unref();

  server.close(async () => {
    try {
      await prisma.$disconnect();
    } catch {
      // Ulanish allaqachon yopilgan bo'lishi mumkin
    }
    console.log("[server] to'xtadi");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Ushlanmagan xatolar jimgina jarayonni o'ldirmasin — avval log yozamiz
process.on("unhandledRejection", (reason) => {
  console.error("[server] ushlanmagan promise xatosi:", reason);
});
