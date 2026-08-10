import { Router } from "express";
import { webhookCallback } from "grammy";
import { getBot } from "../bot/index.js";
import { env } from "../config/env.js";

const router = Router();

// Telegram webhook endpointi (production).
// Lokal ishlab chiqishda buning o'rniga `npm run bot:dev` (long polling).

// Har so'rovda yangi handler yaratmaymiz
let handler;

function getHandler() {
  if (!handler) {
    handler = webhookCallback(getBot(), "express", {
      // Telegram 60 soniya kutadi; biz undan oldinroq javob qaytaramiz
      timeoutMilliseconds: 55_000,
      secretToken: env.botWebhookSecret || undefined,
    });
  }

  return handler;
}

router.post("/", async (req, res, next) => {
  try {
    await getHandler()(req, res, next);
  } catch (err) {
    // Telegram 200 dan boshqa javob olsa, xabarni qayta-qayta yuboraveradi.
    // Shuning uchun xatoni log qilib, baribir 200 qaytaramiz.
    console.error("[bot] webhook xatosi:", err?.message || err);
    if (!res.headersSent) res.status(200).send("ok");
  }
});

// Brauzerdan ochib tekshirish uchun
router.get("/", (req, res) => {
  res.status(200).send("APEX bot webhook ishlayapti");
});

export default router;
