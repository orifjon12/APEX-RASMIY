import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env.js";

// Sessiya = imzolangan JWT. Backend cookie bilan ishlamaydi — token
// javobda qaytariladi, keyingi so'rovlarda `Authorization: Bearer <token>`
// sarlavhasida keladi. Cookie'ni frontend o'zi (birinchi tomon sifatida)
// saqlaydi — shunda cross-origin cookie muammosi umuman tug'ilmaydi.

const SESSION_HOURS = 12;

// Token amal qilish muddati (sekundda) — frontend cookie maxAge uchun
export const SESSION_MAX_AGE = SESSION_HOURS * 60 * 60;

function getSecretKey() {
  const secret = env.authSecret;

  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET .env da yo'q yoki juda qisqa (kamida 32 ta belgi bo'lishi kerak)"
    );
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(username) {
  return await new SignJWT({ username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getSecretKey());
}

// Tokenni tekshiradi. Yaroqsiz yoki muddati o'tgan bo'lsa — null.
export async function verifySessionToken(token) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    return null;
  }
}
