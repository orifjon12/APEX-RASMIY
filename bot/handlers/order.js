// Buyurtma dialogi: ism → telefon → do'kon nomi → do'kon turi → tasdiqlash

const { prisma } = require("../lib/prisma");
const { texts } = require("../texts");
const {
  phoneKeyboard,
  storeTypeKeyboard,
  confirmKeyboard,
  afterOrderKeyboard,
  cartMenu,
} = require("../keyboards");
const {
  STATES,
  getUser,
  readCart,
  saveCart,
  setState,
  clearState,
  loadCartItems,
} = require("../lib/session");
const { render, say } = require("../lib/ui");
const { normalizePhone, displayPhone, isValidPhone } = require("../lib/phone");
const { notifyAdmin } = require("./admin");

const CANCEL_TEXT = "❌ Bekor qilish";
// Do'kon nomini o'tkazib yuborish uchun mijoz shu belgini yuboradi
const SKIP_TEXT = "-";

// Savat qatorlari — tasdiqlash va admin xabari uchun
function cartLines(items) {
  return items.map((item, i) =>
    texts.cartLine(i + 1, item.product.name, item.product.price, item.quantity)
  );
}

// Dialogni to'xtatib, savatga qaytaramiz
async function cancelOrder(ctx, user) {
  await clearState(user.id);

  await ctx.reply(texts.orderCancelled, {
    parse_mode: "HTML",
    reply_markup: { remove_keyboard: true },
  });

  const { items, total } = await loadCartItems(readCart(user));

  if (items.length === 0) {
    await say(ctx, texts.cartEmpty, cartMenu(false));
  } else {
    await say(ctx, texts.cartTitle(cartLines(items), total), cartMenu(true));
  }
}

// Telefon qabul qilingandan keyingi umumiy qadam.
//
// Shu xabar bilan reply-klaviaturani ham olib tashlaymiz: telefon so'ralgan
// bosqichda "Raqamni yuborish" tugmasi chiqqan edi, endi u kerak emas.
// Bir xabarda ham inline tugma, ham remove_keyboard bo'lolmaydi — shuning
// uchun do'kon nomini oddiy matn bilan so'raymiz.
async function askStoreName(ctx, userId, data) {
  await setState(userId, STATES.ORDER_STORE_NAME, data);

  await ctx.reply(texts.orderAskStoreName, {
    parse_mode: "HTML",
    reply_markup: { remove_keyboard: true },
  });
}

// Tasdiqlash ekrani
async function showConfirm(ctx, user, data) {
  const { items, total } = await loadCartItems(readCart(user));

  if (items.length === 0) {
    await clearState(user.id);
    await say(ctx, texts.cartEmpty, cartMenu(false));
    return;
  }

  await setState(user.id, STATES.ORDER_CONFIRM, { ...data, total });

  await say(ctx, texts.orderConfirmTitle(data, cartLines(items), total), confirmKeyboard());
}

function register(bot) {
  // ---------- Buyurtmani boshlash ----------
  bot.callbackQuery("order:start", async (ctx) => {
    const user = await getUser(ctx.from);
    const { items } = await loadCartItems(readCart(user));

    if (items.length === 0) {
      await ctx.answerCallbackQuery({ text: "Savat bo'sh", show_alert: true });
      await render(ctx, texts.cartEmpty, cartMenu(false));
      return;
    }

    await setState(user.id, STATES.ORDER_NAME, {});
    await say(ctx, texts.orderAskName);
  });

  // ---------- Bekor qilish (inline tugma) ----------
  bot.callbackQuery("order:cancel", async (ctx) => {
    const user = await getUser(ctx.from);
    await cancelOrder(ctx, user);
  });

  // ---------- /bekor buyrug'i ----------
  bot.command("bekor", async (ctx) => {
    const user = await getUser(ctx.from);

    if (!user.state) {
      await say(ctx, texts.mainMenuTitle);
      return;
    }

    await cancelOrder(ctx, user);
  });

  // ---------- Do'kon turi (inline tugmalar) ----------
  bot.callbackQuery(/^order:storeType:(\d+)$/, async (ctx) => {
    const user = await getUser(ctx.from);

    if (user.state !== STATES.ORDER_STORE_TYPE) {
      await ctx.answerCallbackQuery();
      return;
    }

    const type = texts.storeTypes[Number(ctx.match[1])];
    const data = { ...(user.stateData || {}), storeType: type ? type.value : null };

    await ctx.answerCallbackQuery();
    await showConfirm(ctx, user, data);
  });

  // ---------- Tasdiqlash ----------
  bot.callbackQuery("order:confirm", async (ctx) => {
    const user = await getUser(ctx.from);

    // IKKI MARTA BOSISHDAN HIMOYA.
    // Holatni faqat ORDER_CONFIRM bo'lganda ORDER_SUBMITTING ga o'zgartiramiz.
    // Ikkinchi bosish shu shartga tushmaydi va count = 0 bo'ladi.
    const claimed = await prisma.botUser.updateMany({
      where: { id: user.id, state: STATES.ORDER_CONFIRM },
      data: { state: STATES.ORDER_SUBMITTING },
    });

    if (claimed.count === 0) {
      await ctx.answerCallbackQuery({ text: texts.orderInProgress });
      return;
    }

    await ctx.answerCallbackQuery();

    // Tugmalarni darrov olib tashlaymiz
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});

    const data = user.stateData || {};
    const { items, total } = await loadCartItems(readCart(user));

    if (items.length === 0) {
      await clearState(user.id);
      await say(ctx, texts.cartEmpty, cartMenu(false));
      return;
    }

    // Buyurtmani yaratamiz. Narx OrderItem ga ko'chiriladi —
    // keyin tarif narxi o'zgarsa ham bu buyurtma eski narxda qoladi.
    const order = await prisma.order.create({
      data: {
        botUserId: user.id,
        fullName: data.fullName,
        phone: data.phone,
        storeName: data.storeName || null,
        storeType: data.storeType || null,
        total,
        items: {
          create: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      select: {
        id: true,
        number: true,
        fullName: true,
        phone: true,
        storeName: true,
        storeType: true,
        total: true,
        status: true,
      },
    });

    // Savat va dialog tozalanadi
    await prisma.botUser.update({
      where: { id: user.id },
      data: { cart: [], state: null, stateData: null, phone: data.phone },
      select: { id: true },
    });

    await say(ctx, texts.orderCreated(order.number), afterOrderKeyboard());

    // Admin xabari — buyurtma ALLAQACHON saqlangan.
    // Telegram ishlamasa ham buyurtma yo'qolmaydi (ichida try/catch bor).
    await notifyAdmin(ctx.api, order, cartLines(items));
  });

  // ---------- Kontakt ulashish ----------
  bot.on("message:contact", async (ctx) => {
    const user = await getUser(ctx.from);

    if (user.state !== STATES.ORDER_PHONE) return;

    const phone = normalizePhone(ctx.message.contact.phone_number);

    if (!phone) {
      await say(ctx, texts.orderPhoneInvalid, phoneKeyboard());
      return;
    }

    const data = { ...(user.stateData || {}), phone: displayPhone(phone), phoneRaw: phone };
    await askStoreName(ctx, user.id, data);
  });

  // ---------- Matnli javoblar ----------
  bot.on("message:text", async (ctx) => {
    const user = await getUser(ctx.from);
    const text = ctx.message.text.trim();

    // Dialogda emasmiz — tushunarsiz xabar
    if (!user.state) {
      await say(ctx, texts.unknownCommand);
      return;
    }

    if (text === CANCEL_TEXT) {
      await cancelOrder(ctx, user);
      return;
    }

    const data = { ...(user.stateData || {}) };

    switch (user.state) {
      // ---- 1. Ism ----
      case STATES.ORDER_NAME: {
        if (text.length < 3) {
          await say(ctx, texts.orderNameTooShort);
          return;
        }

        data.fullName = text.slice(0, 100);
        await setState(user.id, STATES.ORDER_PHONE, data);
        await say(ctx, texts.orderAskPhone, phoneKeyboard());
        return;
      }

      // ---- 2. Telefon (qo'lda yozilgan) ----
      case STATES.ORDER_PHONE: {
        if (!isValidPhone(text)) {
          await say(ctx, texts.orderPhoneInvalid, phoneKeyboard());
          return;
        }

        const phone = normalizePhone(text);
        data.phone = displayPhone(phone);
        data.phoneRaw = phone;

        await askStoreName(ctx, user.id, data);
        return;
      }

      // ---- 3. Do'kon nomi ----
      case STATES.ORDER_STORE_NAME: {
        data.storeName = text === SKIP_TEXT ? null : text.slice(0, 100);

        await setState(user.id, STATES.ORDER_STORE_TYPE, data);
        await say(ctx, texts.orderAskStoreType, storeTypeKeyboard());
        return;
      }

      // ---- Boshqa bosqichlarda matn kutilmaydi ----
      default:
        await say(ctx, texts.unknownCommand);
    }
  });
}

module.exports = { register };
