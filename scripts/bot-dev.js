// Lokal ishlab chiqish uchun: long polling.
// Ishlatish:  npm run bot:dev
//
// Webhook uchun ommaviy URL kerak — lokalda uni sozlash noqulay.
// Shuning uchun bu yerda bot Telegram'dan yangilanishlarni o'zi so'rab oladi.

const { createBot } = require("../bot/index.js");

async function main() {
  const bot = createBot();

  // Webhook o'rnatilgan bo'lsa, polling ishlamaydi — avval o'chiramiz
  await bot.api.deleteWebhook({ drop_pending_updates: false });

  const me = await bot.api.getMe();
  console.log(`Bot ishga tushdi: @${me.username}`);
  console.log("To'xtatish uchun: Ctrl+C\n");

  // Ctrl+C bosilganda toza to'xtash
  process.once("SIGINT", () => bot.stop());
  process.once("SIGTERM", () => bot.stop());

  await bot.start({
    onStart: () => console.log("Yangilanishlar kutilmoqda..."),
  });
}

main().catch((err) => {
  console.error("\n" + (err.message || err));
  process.exit(1);
});
