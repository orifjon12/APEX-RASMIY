// Telegram'ga webhook manzilini aytadi.
// Ishlatish:  npm run bot:webhook
//
// Railway'ga deploy qilgandan KEYIN bir marta ishlatiladi.
// .env da WEBHOOK_URL bo'lishi kerak, masalan:
//   WEBHOOK_URL="https://apex.up.railway.app"

const { config, assertConfig } = require("../bot/config.js");

async function main() {
  assertConfig();

  if (!config.webhookUrl) {
    throw new Error(
      ".env da WEBHOOK_URL yo'q.\n" + 'Masalan: WEBHOOK_URL="https://apex.up.railway.app"'
    );
  }

  const url = `${config.webhookUrl.replace(/\/+$/, "")}/api/bot`;

  const res = await fetch(`https://api.telegram.org/bot${config.botToken}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      secret_token: config.webhookSecret || undefined,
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
  const infoRes = await fetch(`https://api.telegram.org/bot${config.botToken}/getWebhookInfo`);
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
