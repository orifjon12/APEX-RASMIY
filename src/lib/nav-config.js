// Navigatsiya menyusining butun tuzilishi shu yerda.
// Yangi band qo'shish uchun faqat shu faylni tahrirlash kifoya —
// JSX ichiga hech narsa yozilmaydi.
//
// Ikonka nomlari `lucide-react` dagi nomlar bilan bir xil bo'lishi shart.
// Ular components/nav/icons.js dagi ro'yxatda ham qayd etilgan.
//
// Har bir band:
//   { label, href, icon?, description? }
//
// Har bir menyu (mega-menyu):
//   { id, label, href?, type, groups?, panel? }
//     type: "link"  — oddiy havola, mega-menyu ochilmaydi
//     type: "mega"  — mega-menyu ochiladi

export const nav = [
  // ---------- 1. Yechimlar ----------
  // Menyu ochiladi (hover/klik), lekin ichidagi bandlar hozircha
  // zayavka formasiga olib boradi — ichki sahifalar hali tayyor emas.
  // Sahifalar yozilgach, har bandning href'ini o'z manziliga qaytarasiz.
  {
    id: "yechimlar",
    label: "Yechimlar",
    type: "mega",
    // Menyu kengligi: keng (do'kon turlari 3 ustunda)
    width: "wide",
    groups: [
      {
        title: "Do'kon boshqaruvi",
        columns: 3,
        items: [
          {
            label: "Kiyim do'koni",
            href: "/#zayavka",
            icon: "Shirt",
          },
          {
            label: "Poyabzal do'koni",
            href: "/#zayavka",
            icon: "Footprints",
          },
          {
            label: "Oziq-ovqat do'koni",
            href: "/#zayavka",
            icon: "ShoppingBasket",
          },
          {
            label: "Qurilish mollari",
            href: "/#zayavka",
            icon: "Hammer",
          },
          {
            label: "Kosmetika do'koni",
            href: "/#zayavka",
            icon: "Sparkles",
          },
          {
            label: "Aksessuarlar",
            href: "/#zayavka",
            icon: "Watch",
          },
          {
            label: "Elektronika",
            href: "/#zayavka",
            icon: "Smartphone",
          },
          {
            label: "Uy-ro'zg'or buyumlari",
            href: "/#zayavka",
            icon: "Lamp",
          },
        ],
      },
      {
        title: "Boshqa",
        columns: 1,
        items: [
          {
            label: "Moliyalashtirish",
            href: "/#zayavka",
            icon: "Landmark",
            description: "Bo'lib to'lash imkoniyati",
          },
          {
            label: "Barcha imkoniyatlar",
            href: "/#imkoniyatlar",
            icon: "LayoutGrid",
            description: "To'liq ro'yxat",
          },
          {
            label: "Integratsiya",
            href: "/#zayavka",
            icon: "Plug",
            description: "Kassa, skaner, printer",
          },
        ],
      },
    ],
    // O'ng tomondagi karta
    panel: {
      kind: "product",
      eyebrow: "Mahsulot",
      title: "Kassa ekranini ko'ring",
      text: "APEX kassasi sensorli ekranda ham, oddiy kompyuterda ham bir xil tez ishlaydi.",
      linkLabel: "Demo olish",
      href: "/#zayavka",
    },
  },

  // ---------- 2. Nima uchun APEX? ----------
  {
    id: "nima-uchun",
    label: "Nima uchun APEX?",
    type: "mega",
    width: "normal",
    groups: [
      {
        title: "Imkoniyatlar",
        columns: 2,
        items: [
          {
            label: "Tovarlar hisobini yuritish",
            href: "/#imkoniyatlar",
            icon: "Package",
            description: "Qoldiq real vaqtda",
          },
          {
            label: "Savdo va kassa",
            href: "/#imkoniyatlar",
            icon: "ScanBarcode",
            description: "Shtrix-kod bilan tez sotuv",
          },
          {
            label: "Marketing",
            href: "/#imkoniyatlar",
            icon: "Megaphone",
            description: "Chegirma va aksiyalar",
          },
          {
            label: "Mijozlarni boshqarish",
            href: "/#imkoniyatlar",
            icon: "Users",
            description: "Qarzlar va sodiqlik kartasi",
          },
          {
            label: "Hisobotlar va tahlillar",
            href: "/#imkoniyatlar",
            icon: "ChartColumn",
            description: "Kun, hafta, oy kesimida",
          },
          {
            label: "Moliyani boshqarish",
            href: "/#imkoniyatlar",
            icon: "Wallet",
            description: "Kassa va xarajatlar",
          },
        ],
      },
    ],
    panel: {
      kind: "story",
      eyebrow: "Mijoz tajribasi",
      title: "Baraka Market: 3 ta filial bitta ekranda",
      text: "Qoldiqni telefondan kuzatish imkoniyati inventarizatsiyaga ketadigan vaqtni sezilarli qisqartirdi.",
      linkLabel: "Batafsil",
      href: "/mijozlar/baraka-market",
    },
  },

  // ---------- 3. Narxlar (oddiy havola) ----------
  {
    id: "narxlar",
    label: "Narxlar",
    type: "link",
    href: "/narxlar",
  },

  // ---------- 4. Resurslar ----------
  {
    id: "resurslar",
    label: "Resurslar",
    type: "mega",
    width: "normal",
    groups: [
      {
        title: "Resurslar",
        columns: 1,
        items: [
          { label: "Blog", href: "/blog", icon: "Newspaper" },
          { label: "Yangilanishlar", href: "/yangilanishlar", icon: "Sparkle" },
          { label: "APEX Akademiyasi", href: "/akademiya", icon: "GraduationCap" },
          { label: "Mijozlar bilan intervyu", href: "/mijozlar", icon: "MessageSquareQuote" },
          { label: "Qo'llab-quvvatlash xizmati", href: "/yordam", icon: "LifeBuoy" },
          { label: "Dasturchilarga", href: "/dasturchilar", icon: "Code" },
        ],
      },
      {
        title: "Hamkorlarga",
        columns: 1,
        items: [
          { label: "Referal dastur", href: "/hamkorlik/referal", icon: "Gift" },
          { label: "Hamkorlik dasturi", href: "/hamkorlik", icon: "Handshake" },
          { label: "Agentlik dasturi", href: "/hamkorlik/agentlik", icon: "Briefcase" },
        ],
      },
    ],
  },

  // ---------- 5. Kompaniya ----------
  {
    id: "kompaniya",
    label: "Kompaniya",
    type: "mega",
    width: "normal",
    groups: [
      {
        title: "Kompaniya",
        columns: 1,
        items: [
          { label: "Aloqa ma'lumotlari", href: "/aloqa", icon: "Phone" },
          { label: "Biz haqimizda", href: "/biz-haqimizda", icon: "Building2" },
          { label: "Media APEX haqida", href: "/matbuot", icon: "Radio" },
          { label: "Vakansiyalar", href: "/vakansiyalar", icon: "UserPlus" },
        ],
      },
    ],
    panel: {
      kind: "gallery",
      eyebrow: "Jamoa",
      title: "APEX jamoasi",
      text: "Toshkentdagi ofisimizda mahsulotni har kuni yaxshilaymiz.",
      linkLabel: "Vakansiyalar",
      href: "/vakansiyalar",
    },
  },
];

// O'ngdagi asosiy tugma
export const navCta = {
  label: "Demo olish",
  href: "/#zayavka",
};
