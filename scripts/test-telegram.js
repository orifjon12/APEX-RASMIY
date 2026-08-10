// Telegram sozlamalarini tekshiradi va sinov xabari yuboradi.
// Ishlatish:  npm run telegram:test
//
// Bu skript token va chat ID ni ekranga chiqarmaydi — faqat
// ular to'g'ri ishlayotganini aytadi.

const fs = require("node:fs");
const path = require("node:path");

// .env faylini o'qiymiz (qo'shimcha kutubxonasiz)
function loadEnv() {
  const file = path.join(process.cwd(), ".env");

  if (!fs.existsSync(file)) {
    console.error("❌ .env fayli topilmadi.");
    console.error("   Avval:  Copy-Item .env.example .env");
    process.exit(1);
  }

  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    // Qo'shtirnoqlarni olib tashlaymiz
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) process.env[key] = value;
  }
}

async function main() {
  loadEnv();

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // 1-tekshiruv: qiymatlar bormi?
  if (!token) {
    console.error("❌ TELEGRAM_BOT_TOKEN .env da bo'sh.");
    console.error("   @BotFather dan token oling va .env ga qo'ying.");
    process.exit(1);
  }

  if (!chatId) {
    console.error("❌ TELEGRAM_CHAT_ID .env da bo'sh.");
    console.error("   Pastdagi yo'riqnomaga qarang (getUpdates).");
    process.exit(1);
  }

  // 2-tekshiruv: token haqiqiymi?
  console.log("Bot tekshirilmoqda...");

  const meRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const me = await meRes.json();

  if (!me.ok) {
    console.error("❌ Token noto'g'ri. Telegram javobi:", me.description);
    process.exit(1);
  }

  console.log(`✅ Bot topildi: @${me.result.username}`);

  // 3-tekshiruv: xabar yuborib ko'ramiz
  console.log("Sinov xabari yuborilmoqda...");

  const sendRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text:
        "✅ <b>APEX — sinov xabari</b>\n\n" +
        "Agar buni ko'rayotgan bo'lsangiz, sozlama to'g'ri.\n" +
        "Endi saytdan kelgan har bir zayavka shu yerga tushadi.",
      parse_mode: "HTML",
    }),
  });

  const send = await sendRes.json();

  if (!send.ok) {
    console.error("❌ Xabar yuborilmadi. Telegram javobi:", send.description);

    if (send.error_code === 400) {
      console.error("   Sabab: TELEGRAM_CHAT_ID noto'g'ri bo'lishi mumkin.");
    }

    if (send.error_code === 403) {
      console.error("   Sabab: botga hali /start yozmagansiz.");
      console.error(`   Telegramda @${me.result.username} ni oching va /start bosing.`);
    }

    process.exit(1);
  }

  console.log("✅ Xabar yuborildi — Telegramni tekshiring.");
}

main().catch((err) => {
  console.error("❌ Kutilmagan xato:", err.message);
  process.exit(1);
});
