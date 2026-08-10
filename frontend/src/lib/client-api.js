// Brauzerdagi komponentlar uchun API yordamchisi.
//
// Brauzer HAR DOIM o'z domenidagi /api/... ga murojaat qiladi. U yerdan
// so'rovni Next.js proxy'si backend'ga uzatadi va sessiya tokenini o'zi
// qo'shadi (src/app/api/). Shu tufayli token brauzerdagi JS'ga umuman
// ko'rinmaydi — httpOnly cookie'da qoladi.

// Qaytadi: { ok, status, data } — tarmoq uzilsa ham xato "otmaydi",
// shunchaki ok: false bo'ladi. Chaqiruvchi joyda try/catch shart emas.
export async function apiRequest(path, { method = "POST", body } = {}) {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    let data = {};
    const text = await res.text();

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = {};
      }
    }

    return { ok: res.ok, status: res.status, data };
  } catch {
    // Internet uzilgan, server javob bermayapti va h.k.
    return {
      ok: false,
      status: 0,
      data: {
        message:
          "Serverga ulanib bo'lmadi. Internetni tekshirib, qaytadan urinib ko'ring.",
      },
    };
  }
}
