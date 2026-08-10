// Bot sozlamalari. .env dagi qiymatlarni o'qiydi va tekshiradi.
// Biror muhim qiymat yo'q bo'lsa — bot ishga tushmaydi va aniq xato beradi.

const fs = require("node:fs");
const path = require("node:path");

// Next.js .env ni o'zi yuklaydi, lekin bot alohida `node` bilan ham
// ishga tushishi mumkin — o'shanda qo'lda o'qiymiz.
function loadEnvFile() {
  const file = path.join(process.cwd(), ".env");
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

    // Mavjud qiymatni bosib ketmaymiz
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

const isProduction = process.env.NODE_ENV === "production";

// Majburiy qiymatlarni tekshiramiz
function requireEnv(name, hint) {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `[bot] .env da ${name} yo'q yoki bo'sh.\n` + (hint ? `      ${hint}\n` : "")
    );
  }

  return value;
}

const config = {
  // Buyurtma boti tokeni (saytdagi TELEGRAM_BOT_TOKEN dan boshqa bot!)
  get botToken() {
    return requireEnv("BOT_TOKEN", "@BotFather da yangi bot oching va tokenini qo'ying.");
  },

  // Buyurtmalar haqida xabar keladigan chat
  get adminChatId() {
    return requireEnv(
      "TELEGRAM_ADMIN_CHAT_ID",
      "Sizning shaxsiy chat ID'ingiz (botning ID si emas!)."
    );
  },

  // Webhook uchun ommaviy manzil, masalan https://apex.up.railway.app
  get webhookUrl() {
    return process.env.WEBHOOK_URL || "";
  },

  // Webhook so'rovlarini tekshirish uchun maxfiy so'z.
  // Bo'lmasa ham ishlaydi, lekin bo'lgani xavfsizroq.
  get webhookSecret() {
    return process.env.BOT_WEBHOOK_SECRET || "";
  },

  isProduction,
};

// Ishga tushishda hammasi joyidami — bir marta tekshiramiz
function assertConfig() {
  const missing = [];

  if (!process.env.BOT_TOKEN) missing.push("BOT_TOKEN");
  if (!process.env.TELEGRAM_ADMIN_CHAT_ID) missing.push("TELEGRAM_ADMIN_CHAT_ID");
  if (!process.env.DATABASE_URL) missing.push("DATABASE_URL");

  if (missing.length > 0) {
    throw new Error(
      `[bot] .env da quyidagilar yo'q: ${missing.join(", ")}\n` +
        "      .env.example faylidan nusxa oling va to'ldiring."
    );
  }

  if (isProduction && !process.env.WEBHOOK_URL) {
    throw new Error(
      "[bot] Production rejimida WEBHOOK_URL majburiy.\n" +
        "      Masalan: WEBHOOK_URL=https://apex.up.railway.app"
    );
  }
}

module.exports = { config, assertConfig };
