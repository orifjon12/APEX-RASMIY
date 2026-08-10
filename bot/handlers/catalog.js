// Katalog: bo'limlar → mahsulotlar ro'yxati → mahsulot tavsifi → savatga qo'shish

const { prisma } = require("../lib/prisma");
const { texts } = require("../texts");
const { catalogMenu, productList, productDetail, backToMain } = require("../keyboards");
const { getUser, readCart, saveCart } = require("../lib/session");
const { render } = require("../lib/ui");

const PRODUCT_FIELDS = {
  id: true,
  name: true,
  description: true,
  price: true,
  category: true,
};

function register(bot) {
  // ---------- Katalog bo'limlari ----------
  bot.callbackQuery("cat:menu", async (ctx) => {
    await render(ctx, texts.catalogTitle, catalogMenu());
  });

  // ---------- Bo'limdagi mahsulotlar ----------
  bot.callbackQuery(/^cat:list:(TARIFF|EQUIPMENT)$/, async (ctx) => {
    const category = ctx.match[1];

    const products = await prisma.product.findMany({
      where: { category, isActive: true },
      orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
      select: PRODUCT_FIELDS,
    });

    if (products.length === 0) {
      await render(ctx, texts.emptyCategory, catalogMenu());
      return;
    }

    const title = category === "TARIFF" ? texts.tariffListTitle : texts.equipmentListTitle;
    await render(ctx, title, productList(products, category));
  });

  // ---------- Bitta mahsulot ----------
  bot.callbackQuery(/^prod:view:(.+)$/, async (ctx) => {
    const product = await prisma.product.findFirst({
      where: { id: ctx.match[1], isActive: true },
      select: PRODUCT_FIELDS,
    });

    if (!product) {
      await render(ctx, texts.productNotFound, catalogMenu());
      return;
    }

    await render(ctx, texts.productDetail(product), productDetail(product));
  });

  // ---------- Savatga qo'shish ----------
  bot.callbackQuery(/^prod:add:(.+)$/, async (ctx) => {
    const product = await prisma.product.findFirst({
      where: { id: ctx.match[1], isActive: true },
      select: PRODUCT_FIELDS,
    });

    if (!product) {
      await ctx.answerCallbackQuery({ text: texts.productNotFound, show_alert: true });
      return;
    }

    const user = await getUser(ctx.from);
    const cart = readCart(user);

    let notice;

    if (product.category === "TARIFF") {
      // Tarif — bittalik. Yangisi eskisining o'rnini egallaydi.
      const existingTariffIds = await prisma.product.findMany({
        where: { category: "TARIFF" },
        select: { id: true },
      });

      const tariffIdSet = new Set(existingTariffIds.map((p) => p.id));
      const hadTariff = cart.some((item) => tariffIdSet.has(item.productId));
      const alreadyThis = cart.some((item) => item.productId === product.id);

      if (alreadyThis) {
        notice = texts.alreadyInCart(product.name);
      } else {
        // Eski tarifni olib tashlaymiz
        const withoutTariffs = cart.filter((item) => !tariffIdSet.has(item.productId));
        withoutTariffs.push({ productId: product.id, quantity: 1 });

        await saveCart(user.id, withoutTariffs);
        notice = hadTariff ? texts.tariffReplaced(product.name) : texts.addedToCart(product.name);
      }
    } else {
      // Jihoz — bir nechtasi bo'lishi mumkin, lekin bir xilini takrorlamaymiz
      const alreadyThis = cart.some((item) => item.productId === product.id);

      if (alreadyThis) {
        notice = texts.alreadyInCart(product.name);
      } else {
        cart.push({ productId: product.id, quantity: 1 });
        await saveCart(user.id, cart);
        notice = texts.addedToCart(product.name);
      }
    }

    // Qalqib chiquvchi bildirishnoma
    await ctx.answerCallbackQuery({ text: notice });

    // Savatdagi son o'zgargani uchun mahsulot ekranini yangilaymiz
    await render(ctx, texts.productDetail(product), productDetail(product));
  });

  // Katalog bo'sh bo'lganda ham menyuga qaytish yo'li bo'lsin
  bot.callbackQuery("cat:back", async (ctx) => {
    await render(ctx, texts.mainMenuTitle, backToMain());
  });
}

module.exports = { register };
