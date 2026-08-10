// nav-config.js dagi ikonka nomlarini haqiqiy komponentga bog'laydi.
//
// Nega shunday? Butun lucide-react kutubxonasini import qilsak, brauzerga
// keraksiz yuz kilobayt kod tushadi. Bu yerda faqat ishlatilayotgan
// ikonkalar import qilinadi.
//
// nav-config.js ga yangi ikonka qo'shsangiz, uni shu yerga ham qo'shing.

import {
  ArrowRight,
  Briefcase,
  Building2,
  ChartColumn,
  ChevronDown,
  Code,
  Footprints,
  Gift,
  GraduationCap,
  Hammer,
  Handshake,
  Lamp,
  Landmark,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  Package,
  Phone,
  Plug,
  Radio,
  ScanBarcode,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkle,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
  Watch,
} from "lucide-react";

const iconMap = {
  ArrowRight,
  Briefcase,
  Building2,
  ChartColumn,
  ChevronDown,
  Code,
  Footprints,
  Gift,
  GraduationCap,
  Hammer,
  Handshake,
  Lamp,
  Landmark,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  Package,
  Phone,
  Plug,
  Radio,
  ScanBarcode,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkle,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
  Watch,
};

// Nom bo'yicha ikonka qaytaradi. Topilmasa — LayoutGrid (zaxira variant),
// shunda noto'g'ri nom yozilsa ham sahifa qulamaydi.
export function getIcon(name) {
  return iconMap[name] || LayoutGrid;
}

export { ChevronDown, ArrowRight };
