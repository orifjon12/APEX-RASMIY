import { SignJWT, jwtVerify } from "jose";

// Bu fayl faqat `jose` ga tayanadi — shuning uchun middleware'da
// (Edge runtime) ham ishlaydi. bcrypt shu yerga qo'shilmasin!

export const SESSION_COOKIE = "apex_session";
const SESSION_HOURS = 12;

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET .env da yo'q yoki juda qisqa (kamida 32 ta belgi bo'lishi kerak)"
    );
  }

  return new TextEncoder().encode(secret);
}

// Sessiya tokenini yaratish
export async function createSessionToken(username) {
  return await new SignJWT({ username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getSecretKey());
}

// Tokenni tekshirish. Yaroqsiz bo'lsa null qaytaradi.
export async function verifySessionToken(token) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    // Muddati o'tgan yoki imzo noto'g'ri
    return null;
  }
}

// Cookie sozlamalari
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_HOURS * 60 * 60,
};
