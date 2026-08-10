// /start, asosiy menyu va ma'lumot bo'limlari

const { texts } = require("../texts");
const { mainMenu, backToMain } = require("../keyboards");
const { getUser, readCart, clearState } = require("../lib/session");
const { render } = require("../lib/ui");

// Saytdagi kontaktlar bilan bir xil bo'lishi uchun qo'lda yozamiz.
// (src/lib/site.js ESM bo'lgani uchun bu yerdan import qilib bo'lmaydi.)
const CONTACT_PHONES = ["+998 94 980 06 16", "+998 50 804 22 25"];
const CONTACT_TELEGRAM = "ACSEND_STORE";

function register(bot) {
  // ---------- /start ----------
  bot.command("start", async (ctx) => {
    const user = await getUser(ctx.from);

    // Yangi boshlanish — yarim qolgan dialogni tozalaymiz
    if (user.state) await clearState(user.id);

    const cart = readCart(user);

    await ctx.reply(texts.welcome(ctx.from.first_name), {
      parse_mode: "HTML",
      reply_markup: mainMenu(cart.length),
      link_preview_options: { is_disabled: true },
    });
  });

  // ---------- Asosiy menyuga qaytish ----------
  bot.callbackQuery("nav:main", async (ctx) => {
    const user = await getUser(ctx.from);
    if (user.state) await clearState(user.id);

    const cart = readCart(user);
    await render(ctx, texts.mainMenuTitle, mainMenu(cart.length));
  });

  // ---------- APEX haqida ----------
  bot.callbackQuery("info:about", async (ctx) => {
    await render(ctx, texts.about, backToMain());
  });

  // ---------- Bog'lanish ----------
  bot.callbackQuery("info:contact", async (ctx) => {
    await render(ctx, texts.contact(CONTACT_PHONES, CONTACT_TELEGRAM), backToMain());
  });
}

module.exports = { register };
