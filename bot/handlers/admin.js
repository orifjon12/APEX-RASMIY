// Admin: yangi buyurtma xabari va status tugmalari

const { prisma } = require("../lib/prisma");
const { config } = require("../config");
const { texts } = require("../texts");
const { adminOrderKeyboard } = require("../keyboards");

// Yangi buyurtma haqida adminga xabar yuboradi.
//
// MUHIM: bu funksiya hech qachon xato "otmaydi". Buyurtma allaqachon
// bazaga yozilgan — Telegram ishlamay qolsa ham u yo'qolmasligi kerak.
async function notifyAdmin(api, order, lines) {
  try {
    await api.sendMessage(config.adminChatId, texts.adminNewOrder(order, lines), {
      parse_mode: "HTML",
      reply_markup: adminOrderKeyboard(order.id, order.status),
      link_preview_options: { is_disabled: true },
    });
  } catch (err) {
    console.error("[bot] admin xabari yuborilmadi:", err?.description || err?.message || err);
  }
}

function register(bot) {
  // ---------- Status o'zgartirish ----------
  bot.callbackQuery(/^adm:st:(NEW|CONTACTED|PAID|CANCELLED):(.+)$/, async (ctx) => {
    const status = ctx.match[1];
    const orderId = ctx.match[2];

    // Faqat admin chatidan kelgan bosishlarni qabul qilamiz
    if (String(ctx.chat?.id) !== String(config.adminChatId)) {
      await ctx.answerCallbackQuery({ text: "Ruxsat yo'q", show_alert: true });
      return;
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      select: {
        id: true,
        number: true,
        fullName: true,
        phone: true,
        storeName: true,
        storeType: true,
        total: true,
        status: true,
        items: {
          select: {
            quantity: true,
            price: true,
            product: { select: { name: true } },
          },
        },
      },
    });

    await ctx.answerCallbackQuery({
      text: texts.adminStatusChanged(texts.statusLabels[status]),
    });

    const lines = order.items.map((item, i) =>
      texts.cartLine(i + 1, item.product.name, item.price, item.quantity)
    );

    // Xabarni yangilaymiz: statusni ko'rsatamiz va tugmalarni qayta chizamiz
    const body =
      texts.adminNewOrder(order, lines) + `\n\nHolat: <b>${texts.statusLabels[status]}</b>`;

    try {
      await ctx.editMessageText(body, {
        parse_mode: "HTML",
        reply_markup: adminOrderKeyboard(order.id, status),
        link_preview_options: { is_disabled: true },
      });
    } catch (err) {
      if (!String(err?.description || "").includes("message is not modified")) {
        console.error("[bot] admin xabarini yangilab bo'lmadi:", err?.description || err?.message);
      }
    }
  });
}

module.exports = { register, notifyAdmin };
