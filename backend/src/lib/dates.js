// Statistika uchun sana chegaralari.
// Server qaysi mintaqada turishidan qat'i nazar, hisob Toshkent vaqti bo'yicha
// bo'lishi kerak. O'zbekistonda yozgi vaqt yo'q — doimiy UTC+5.
const TZ_OFFSET_MS = 5 * 60 * 60 * 1000;

// Bugungi kunning boshlanishi (Toshkent bo'yicha), UTC ko'rinishida
export function startOfToday() {
  const local = new Date(Date.now() + TZ_OFFSET_MS);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - TZ_OFFSET_MS);
}

// Joriy haftaning boshlanishi (dushanba, Toshkent bo'yicha)
export function startOfWeek() {
  const local = new Date(Date.now() + TZ_OFFSET_MS);
  local.setUTCHours(0, 0, 0, 0);

  // getUTCDay(): 0 = yakshanba, 1 = dushanba ...
  const day = local.getUTCDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;

  local.setUTCDate(local.getUTCDate() - daysSinceMonday);

  return new Date(local.getTime() - TZ_OFFSET_MS);
}
