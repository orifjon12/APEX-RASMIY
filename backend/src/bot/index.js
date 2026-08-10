// Botni yig'ish: handlerlarni ulash, xatolarni ushlash.
//
// Bu fayl botni ISHGA TUSHIRMAYDI — faqat tayyorlaydi.
//   - production: src/routes/bot.routes.js (webhook)
//   - lokal:      scripts/bot-dev.js (long polling)

import { Bot } from "grammy";
import { env, assertBotEnv } from "../config/env.js";
import { texts } from "./texts.js";

import * as startHandler from "./handlers/start.js";
import * as catalogHandler from "./handlers/catalog.js";
import * as cartHandler from "./handlers/cart.js";
import * as orderHandler from "./handlers/order.js";
import * as adminHandler from "./handlers/admin.js";

let botInstance = null;

export function createBot() {
  assertBotEnv();

  const bot = new Bot(env.botToken);

  // ---------- Har bir callback'ga javob ----------
  // Telegram tugma bosilganda javob kutadi. Javob bermasak, tugmada
  // aylanma yuklanish belgisi qotib qoladi va bot ishlamayotgandek ko'rinadi.
  //
  // Handlerlar o'zi answerCallbackQuery chaqirishi mumkin (matn bilan);
  // bu middleware esa chaqirilmay qolgan hollarni qoplaydi.
  bot.use(async (ctx, next) => {
    if (!ctx.callbackQuery) {
      await next();
      return;
    }

    let answered = false;
    const original = ctx.answerCallbackQuery.bind(ctx);

    ctx.answerCallbackQuery = async (...args) => {
      answered = true;
      return original(...args);
    };

    try {
      await next();
    } finally {
      if (!answered) {
        // Xato bo'lgan taqdirda ham tugmani "bo'shatamiz"
        await original().catch(() => {});
      }
    }
  });

  // ---------- Handlerlar ----------
  // Tartib muhim: buyruqlar avval, umumiy matn handleri oxirida.
  startHandler.register(bot);
  catalogHandler.register(bot);
  cartHandler.register(bot);
  adminHandler.register(bot);
  orderHandler.register(bot);

  // ---------- Xatolarni ushlash ----------
  // Bitta handler yiqilsa ham bot to'xtab qolmasligi kerak.
  bot.catch(async (err) => {
    const ctx = err.ctx;

    console.error(
      "[bot] handler xatosi:",
      ctx?.update?.update_id,
      err.error?.description || err.error?.message || err.error
    );

    try {
      if (ctx?.callbackQuery) {
        await ctx.answerCallbackQuery({ text: texts.error, show_alert: true });
      } else if (ctx?.chat) {
        await ctx.reply(texts.error);
      }
    } catch {
      // Foydalanuvchiga xabar berib ham bo'lmadi — faqat log qoladi
    }
  });

  return bot;
}

// Bitta nusxa (webhook har so'rovda yangi bot yaratmasin)
export function getBot() {
  if (!botInstance) botInstance = createBot();
  return botInstance;
}
