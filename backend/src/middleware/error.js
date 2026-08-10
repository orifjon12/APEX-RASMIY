// Topilmagan yo'llar
export function notFound(req, res) {
  res.status(404).json({ ok: false, message: `Yo'l topilmadi: ${req.method} ${req.path}` });
}

// Oxirgi himoya qatlami: handler ichida ushlanmagan xato shu yerga tushadi.
// Express 4 da async handler'ning "rejected promise"'i o'zi bu yerga kelmaydi —
// shuning uchun route'larda `asyncHandler` o'ramidan foydalanamiz.
export function errorHandler(err, req, res, _next) {
  console.error("[api] ushlanmagan xato:", req.method, req.path, err?.stack || err);

  // Javob allaqachon yuborila boshlagan bo'lsa — Express'ning o'ziga qoldiramiz
  if (res.headersSent) return;

  res.status(500).json({
    ok: false,
    message: "Serverda texnik xatolik yuz berdi. Birozdan keyin urinib ko'ring.",
  });
}

// async route handler'larni o'raydi: xato bo'lsa next(err) ga uzatadi
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
