// Xabar ko'rsatish yordamchilari.

// Menyular orasida yurganda YANGI xabar yubormaymiz — mavjudini tahrirlaymiz.
// Aks holda chat o'nlab bir xil xabar bilan to'lib ketadi.
//
// Ikki holatda tahrirlab bo'lmaydi:
//   1. Xabar callback'dan kelmagan (oddiy matn javobi)
//   2. Matn ham, klaviatura ham o'zgarmagan ("message is not modified")
// Ikkalasida ham yangi xabar yuboramiz yoki jim o'tamiz.
async function render(ctx, text, keyboard) {
  const options = {
    parse_mode: "HTML",
    reply_markup: keyboard,
    link_preview_options: { is_disabled: true },
  };

  if (ctx.callbackQuery?.message) {
    try {
      await ctx.editMessageText(text, options);
      return;
    } catch (err) {
      // Matn o'zgarmagan bo'lsa Telegram xato beradi — bu muammo emas
      if (String(err?.description || "").includes("message is not modified")) return;

      // Boshqa xatolarda yangi xabar yuborib ko'ramiz
      console.error("[bot] editMessageText xatosi:", err?.description || err?.message);
    }
  }

  await ctx.reply(text, options);
}

// Oddiy javob (dialog bosqichlarida — bu yerda tahrirlash mos kelmaydi)
async function say(ctx, text, keyboard) {
  await ctx.reply(text, {
    parse_mode: "HTML",
    reply_markup: keyboard,
    link_preview_options: { is_disabled: true },
  });
}

module.exports = { render, say };
