// Savat: ko'rish, bitta mahsulotni o'chirish, tozalash

const { texts } = require("../texts");
const { cartMenu, cartRemoveMenu } = require("../keyboards");
const { getUser, readCart, saveCart, loadCartItems } = require("../lib/session");
const { render } = require("../lib/ui");

// Savat matnini va tugmalarini tayyorlaydi
async function buildCartView(user) {
  const cart = readCart(user);
  const { items, total } = await loadCartItems(cart);

  if (items.length === 0) {
    return { text: texts.cartEmpty, keyboard: cartMenu(false), items, total };
  }

  const lines = items.map((item, i) =>
    texts.cartLine(i + 1, item.product.name, item.product.price, item.quantity)
  );

  return {
    text: texts.cartTitle(lines, total),
    keyboard: cartMenu(true),
    items,
    total,
  };
}

function register(bot) {
  // ---------- Savatni ko'rish ----------
  bot.callbackQuery("cart:view", async (ctx) => {
    const user = await getUser(ctx.from);
    const view = await buildCartView(user);

    await render(ctx, view.text, view.keyboard);
  });

  // ---------- O'chirish ro'yxati ----------
  bot.callbackQuery("cart:removeMenu", async (ctx) => {
    const user = await getUser(ctx.from);
    const { items } = await loadCartItems(readCart(user));

    if (items.length === 0) {
      await render(ctx, texts.cartEmpty, cartMenu(false));
      return;
    }

    await render(ctx, texts.removeTitle, cartRemoveMenu(items));
  });

  // ---------- Bitta mahsulotni o'chirish ----------
  bot.callbackQuery(/^cart:del:(.+)$/, async (ctx) => {
    const productId = ctx.match[1];
    const user = await getUser(ctx.from);
    const cart = readCart(user);

    const next = cart.filter((item) => item.productId !== productId);
    await saveCart(user.id, next);

    await ctx.answerCallbackQuery({ text: texts.itemRemoved });

    // Yangilangan savatni ko'rsatamiz
    const view = await buildCartView({ ...user, cart: next });
    await render(ctx, view.text, view.keyboard);
  });

  // ---------- Tozalash ----------
  bot.callbackQuery("cart:clear", async (ctx) => {
    const user = await getUser(ctx.from);
    await saveCart(user.id, []);

    await ctx.answerCallbackQuery({ text: texts.cartCleared });
    await render(ctx, texts.cartEmpty, cartMenu(false));
  });
}

module.exports = { register, buildCartView };
