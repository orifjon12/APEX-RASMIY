// Botning BARCHA matnlari shu yerda.
// So'zni o'zgartirmoqchi bo'lsangiz — faqat shu faylni tahrirlang,
// handler'lar ichida qidirib yurish shart emas.

// Narxni "1 200 000 so'm" ko'rinishida yozadi
function formatPrice(value) {
  return new Intl.NumberFormat("uz-UZ").format(value).replace(/,/g, " ") + " so'm";
}

const texts = {
  formatPrice,

  // ---------- Umumiy ----------
  error: "⚠️ Xatolik yuz berdi. Qaytadan urinib ko'ring.",
  unknownCommand: "Tushunmadim. Pastdagi tugmalardan foydalaning yoki /start bosing.",

  // ---------- /start ----------
  welcome: (name) =>
    `Assalomu alaykum${name ? `, ${name}` : ""}! 👋\n\n` +
    "Men — <b>APEX</b> boti. APEX do'kon boshqaruv tizimining tariflari va " +
    "qo'shimcha jihozlari bilan tanishib, buyurtma qoldirishingiz mumkin.\n\n" +
    "Quyidagi bo'limlardan birini tanlang:",

  mainMenuTitle: "Asosiy menyu. Kerakli bo'limni tanlang:",

  // ---------- Katalog ----------
  catalogTitle: "🛒 <b>Katalog</b>\n\nQaysi bo'lim qiziqtiradi?",

  tariffListTitle:
    "💼 <b>Tarif rejalari</b>\n\n" +
    "Bittasini tanlaysiz. Batafsil ma'lumot uchun tarif nomini bosing:",

  equipmentListTitle:
    "🖨 <b>Qo'shimcha jihozlar</b>\n\n" +
    "Bir nechtasini tanlashingiz mumkin. Batafsil uchun nomini bosing:",

  emptyCategory: "Bu bo'limda hozircha mahsulot yo'q.",

  productDetail: (product) =>
    `<b>${product.name}</b>\n\n` +
    (product.description ? `${product.description}\n\n` : "") +
    `💰 Narxi: <b>${formatPrice(product.price)}</b>`,

  productNotFound: "Mahsulot topilmadi. Katalogga qaytamiz.",

  addedToCart: (name) => `✅ "${name}" savatga qo'shildi`,
  tariffReplaced: (name) => `✅ Tarif "${name}" ga almashtirildi`,
  alreadyInCart: (name) => `"${name}" allaqachon savatda`,

  // ---------- Savat ----------
  cartEmpty:
    "🧺 <b>Savat bo'sh</b>\n\n" + "Katalogdan tarif yoki jihoz tanlab, savatga qo'shing.",

  cartTitle: (lines, total) =>
    "🧺 <b>Savatingiz</b>\n\n" +
    lines.join("\n") +
    `\n\n<b>Jami: ${formatPrice(total)}</b>`,

  cartLine: (index, name, price, quantity) =>
    `${index}. ${name}` +
    (quantity > 1 ? ` × ${quantity}` : "") +
    ` — ${formatPrice(price * quantity)}`,

  cartCleared: "Savat tozalandi",
  itemRemoved: "Mahsulot savatdan olib tashlandi",
  removeTitle: "Qaysi mahsulotni o'chirmoqchisiz?",

  // ---------- Buyurtma ----------
  orderAskName:
    "📝 <b>Buyurtma berish</b> (1/4)\n\n" +
    "Ism-familiyangizni yozing:\n\n" +
    "<i>Bekor qilish uchun /bekor</i>",

  orderNameTooShort: "Ism juda qisqa. Kamida 3 ta harf yozing:",

  orderAskPhone:
    "📞 <b>Telefon raqam</b> (2/4)\n\n" +
    "Pastdagi <b>«Raqamni yuborish»</b> tugmasini bosing — bu eng qulay yo'l.\n\n" +
    "Yoki raqamni qo'lda yozing: <code>+998 90 123 45 67</code>",

  orderPhoneInvalid:
    "Raqam to'liq emas. Namuna: <code>+998 90 123 45 67</code>\n" +
    "Yoki pastdagi tugmani bosing:",

  orderAskStoreName:
    "🏪 <b>Do'kon nomi</b> (3/4)\n\n" +
    "Do'koningiz nomini yozing.\n\n" +
    "<i>Nomi yo'q bo'lsa yoki aytishni xohlamasangiz — «-» yuboring</i>",

  orderAskStoreType: "📦 <b>Do'kon turi</b> (4/4)\n\nDo'koningiz qaysi turga kiradi?",

  orderConfirmTitle: (data, lines, total) =>
    "🔍 <b>Buyurtmani tasdiqlang</b>\n\n" +
    `👤 ${data.fullName}\n` +
    `📞 ${data.phone}\n` +
    (data.storeName ? `🏪 ${data.storeName}\n` : "") +
    (data.storeType ? `📦 ${data.storeType}\n` : "") +
    "\n<b>Tanlanganlar:</b>\n" +
    lines.join("\n") +
    `\n\n<b>Jami: ${formatPrice(total)}</b>\n\n` +
    "Hammasi to'g'rimi?",

  orderCreated: (number) =>
    "✅ <b>Buyurtmangiz qabul qilindi!</b>\n\n" +
    `Buyurtma raqami: <b>#${number}</b>\n\n` +
    "Mutaxassisimiz ish vaqtida siz bilan bog'lanadi. Rahmat! 🙌",

  orderCancelled: "Buyurtma bekor qilindi. Savatingiz saqlanib qoldi.",
  orderInProgress: "Buyurtma allaqachon yuborilmoqda, biroz kuting...",

  // ---------- Ma'lumot ----------
  about:
    "ℹ️ <b>APEX haqida</b>\n\n" +
    "APEX — O'zbekistondagi do'konlar uchun boshqaruv tizimi.\n\n" +
    "• Sotuv va kassa\n" +
    "• Ombor va qoldiq nazorati\n" +
    "• Shtrix-kod bilan ishlash\n" +
    "• Narx yorliqlarini chop etish\n" +
    "• Hisobotlar va tahlillar\n" +
    "• Mijozlar va qarzlar\n\n" +
    "O'rnatish bir kunda, xodimlarni o'qitish bepul.",

  contact: (phones, telegram) =>
    "📞 <b>Bog'lanish</b>\n\n" +
    phones.map((p) => `• ${p}`).join("\n") +
    `\n• Telegram: @${telegram}\n\n` +
    "Ish vaqti: Du–Sh, 9:00 – 18:00",

  // ---------- Admin ----------
  adminNewOrder: (order, lines) =>
    `🔔 <b>Yangi buyurtma #${order.number}</b>\n\n` +
    `👤 ${order.fullName}\n` +
    `📞 ${order.phone}\n` +
    (order.storeName ? `🏪 ${order.storeName}\n` : "") +
    (order.storeType ? `📦 ${order.storeType}\n` : "") +
    "\n<b>Buyurtma:</b>\n" +
    lines.join("\n") +
    `\n\n<b>Jami: ${formatPrice(order.total)}</b>`,

  adminStatusChanged: (status) => `Status o'zgartirildi: ${status}`,

  statusLabels: {
    NEW: "🆕 Yangi",
    CONTACTED: "📞 Bog'landim",
    PAID: "💰 To'landi",
    CANCELLED: "❌ Bekor qilindi",
  },

  storeTypes: [
    { value: "Oziq-ovqat", label: "Oziq-ovqat" },
    { value: "Kiyim", label: "Kiyim" },
    { value: "Texnika", label: "Texnika" },
    { value: "Boshqa", label: "Boshqa" },
  ],
};

module.exports = { texts, formatPrice };
