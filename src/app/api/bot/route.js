import { webhookCallback } from "grammy";
import { getBot } from "../../../../bot/index.js";

// Telegram webhook endpointi (production).
// Lokal ishlab chiqishda buning o'rniga `npm run bot:dev` (long polling) ishlatiladi.

export const dynamic = "force-dynamic";
export const runtime = "nodejs"; // grammY va Prisma Edge'da ishlamaydi

// Har so'rovda yangi bot yaratmaymiz — getBot() bitta nusxani qaytaradi
let handler;

function getHandler() {
  if (!handler) {
    handler = webhookCallback(getBot(), "std/http", {
      // Telegram 60 soniya kutadi; biz undan oldinroq javob qaytaramiz
      timeoutMilliseconds: 55_000,
      secretToken: process.env.BOT_WEBHOOK_SECRET || undefined,
    });
  }

  return handler;
}

export async function POST(request) {
  try {
    return await getHandler()(request);
  } catch (err) {
    // Telegram 200 dan boshqa javob olsa, xabarni qayta-qayta yuboraveradi.
    // Shuning uchun xatoni log qilib, 200 qaytaramiz.
    console.error("[bot] webhook xatosi:", err?.message || err);
    return new Response("ok", { status: 200 });
  }
}

// Brauzerdan ochib tekshirish uchun
export async function GET() {
  return new Response("APEX bot webhook ishlayapti", { status: 200 });
}
