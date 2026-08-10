import { storeTypeLabel } from "../lib/labels.js";
import { displayPhone } from "../lib/phone.js";
import { env } from "../config/env.js";

// Telegram HTML rejimi uchun maxsus belgilarni ekranlash
function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Yangi zayavka haqida Telegram botdan xabar yuboradi.
//
// MUHIM: bu funksiya hech qachon xato "otmaydi". Telegram ishlamay qolsa ham
// zayavka bazaga saqlangan bo'ladi — shuning uchun hamma narsa try/catch ichida,
// xato bo'lsa faqat konsolga log yoziladi.
export async function sendTelegramNotification(lead) {
  const token = env.siteBotToken;
  const chatId = env.siteChatId;

  // Sozlanmagan bo'lsa — jimgina o'tkazib yuboramiz
  if (!token || !chatId) {
    console.warn("[telegram] TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID sozlanmagan");
    return;
  }

  const lines = [
    "🔔 <b>Yangi zayavka</b>",
    "",
    `👤 <b>Ism:</b> ${escapeHtml(lead.fullName)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(displayPhone(lead.phone))}`,
  ];

  if (lead.storeName) {
    lines.push(`🏪 <b>Do'kon:</b> ${escapeHtml(lead.storeName)}`);
  }

  lines.push(`📦 <b>Turi:</b> ${escapeHtml(storeTypeLabel(lead.storeType))}`);

  if (lead.comment) {
    lines.push("", `💬 <b>Izoh:</b> ${escapeHtml(lead.comment)}`);
  }

  try {
    // 10 soniyadan uzoq kutmaymiz — forma javobini kechiktirmaslik uchun
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[telegram] xabar yuborilmadi:", res.status, body);
    }
  } catch (err) {
    // Tarmoq xatosi, timeout va h.k. — zayavkaga ta'sir qilmaydi
    console.error("[telegram] xato:", err?.message || err);
  }
}
