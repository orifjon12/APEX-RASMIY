// Telegram'ga webhook manzilini aytadi.
// Ishlatish:  npm run bot:webhook
//
// Odatda buni QO'LDA ishlatish shart emas: backend production rejimida
// ishga tushganda webhook'ni o'zi o'rnatadi (src/server.js). Bu skript
// tekshirish yoki manzilni majburan yangilash uchun qoldirilgan.
//
// backend/.env da WEBHOOK_URL bo'lishi kerak — bu BACKEND servisining
// manzili (frontend emas!), masalan:
//   WEBHOOK_URL="https://apex-backend.up.railway.app"

import { env, assertBotEnv } from "../src/config/env.js";

async function main() {
  assertBotEnv();

  if (!env.botWebhookUrl) {
    throw new Error(
      ".env da WEBHOOK_URL yo'q.\n" +
        'Masalan: WEBHOOK_URL="https://apex-backend.up.railway.app"'
    );
  }

  const url = `${env.botWebhookUrl}/api/bot`;

  const res = await fetch(`https://api.telegram.org/bot${env.botToken}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      secret_token: env.botWebhookSecret || undefined,
      drop_pending_updates: true,
      allowed_updates: ["message", "callback_query"],
    }),
  });

  const data = await res.json();

  if (!data.ok) {
    throw new Error(`Webhook o'rnatilmadi: ${data.description}`);
  }

  console.log(`✅ Webhook o'rnatildi: ${url}`);

  // Holatni tekshiramiz
  const infoRes = await fetch(`https://api.telegram.org/bot${env.botToken}/getWebhookInfo`);
  const info = await infoRes.json();

  if (info.ok) {
    console.log(`   Kutilayotgan yangilanishlar: ${info.result.pending_update_count}`);
    if (info.result.last_error_message) {
      console.log(`   ⚠️ Oxirgi xato: ${info.result.last_error_message}`);
    }
  }
}

main().catch((err) => {
  console.error("❌ " + (err.message || err));
  process.exit(1);
});
