import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Sign-in for the private leads page: one password, one signed cookie.
export const COOKIE = "pw_desk";
export const DAYS = 30;

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const secret = () => {
  const s = process.env.SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
};
// Tied to the password too, so changing the password signs everyone out.
const sign = (exp: string, key: string) => createHmac("sha256", key).update(`${exp}.${process.env.ADMIN_PASSWORD}`).digest("base64url");

export const deskReady = () => Boolean(secret() && (process.env.ADMIN_PASSWORD ?? "").length >= 12);
export const passwordOk = (given: string) => deskReady() && same(given, process.env.ADMIN_PASSWORD!);

export function newSession(now = Date.now()) {
  const exp = String(now + DAYS * 86_400_000);
  return `${exp}.${sign(exp, secret()!)}`;
}

export function sessionOk(token: string | undefined, now = Date.now()) {
  if (!token || !deskReady()) return false;
  const [exp, sig] = token.split(".");
  return Boolean(exp && sig && /^\d+$/.test(exp) && Number(exp) > now && same(sig, sign(exp, secret()!)));
}
