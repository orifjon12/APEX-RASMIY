// /start, asosiy menyu va ma'lumot bo'limlari

import { texts } from "../texts.js";
import { mainMenu, backToMain } from "../keyboards.js";
import { getUser, readCart, clearState } from "../lib/session.js";
import { render } from "../lib/ui.js";

// Saytdagi kontaktlar bilan bir xil bo'lishi uchun qo'lda yozamiz.
// (Kontaktlar frontend/src/lib/site.js da ham bor — backend frontend fayllarini
// import qilmaydi, shuning uchun ikki joyda turadi. Birini o'zgartirsangiz
// ikkinchisini ham yangilang.)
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

export { register };
