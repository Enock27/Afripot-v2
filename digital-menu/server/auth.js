import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { db } from './db.js';

const kdf = promisify(scrypt);
const OPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const DAYS = 7;
const sha = (s) => createHash('sha256').update(s).digest('hex');
export const newId = () => randomBytes(9).toString('base64url');

export async function hashPassword(pw) {
  const salt = randomBytes(16);
  return `${salt.toString('base64')}.${(await kdf(pw, salt, 32, OPT)).toString('base64')}`;
}
export async function checkPassword(pw, stored) {
  const [salt, hash] = stored.split('.').map((s) => Buffer.from(s, 'base64'));
  return timingSafeEqual(await kdf(pw, salt, 32, OPT), hash);
}
// Compared against when the email is unknown, so both cases take the same time.
let decoy;
export const decoyHash = async () => (decoy ??= await hashPassword(randomBytes(12).toString('hex')));

const secure = (c) => new URL(c.req.url).protocol === 'https:' || c.req.header('x-forwarded-proto') === 'https';
const cookieName = (c) => (secure(c) ? '__Host-afripot' : 'afripot');

export async function startSession(c, userId) {
  const token = randomBytes(32).toString('base64url');
  const d = await db();
  await d.query('DELETE FROM sessions WHERE expires_at < now()');
  await d.query(`INSERT INTO sessions VALUES ($1,$2, now() + interval '${DAYS} days')`, [sha(token), userId]);
  setCookie(c, cookieName(c), token, { httpOnly: true, secure: secure(c), sameSite: 'Strict', path: '/', maxAge: DAYS * 86400 });
}
export async function endSession(c) {
  const t = getCookie(c, cookieName(c));
  if (t) await (await db()).query('DELETE FROM sessions WHERE token_hash=$1', [sha(t)]);
  deleteCookie(c, cookieName(c), { path: '/', secure: secure(c) });
}
export async function currentUser(c) {
  const t = getCookie(c, cookieName(c));
  if (!t) return null;
  const [u] = await (await db()).query(
    'SELECT u.id,u.email,u.name,u.role,u.password_hash FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()', [sha(t)]);
  return u || null;
}

// At most 8 wrong passwords per email and 30 per address in 15 minutes.
export async function tooManyTries(email, ip) {
  const d = await db();
  await d.query("DELETE FROM login_failures WHERE at < now() - interval '15 minutes'");
  const [r] = await d.query('SELECT count(*) FILTER (WHERE key=$1)::int a, count(*) FILTER (WHERE key=$2)::int b FROM login_failures', ['e:' + email, 'i:' + ip]);
  return r.a >= 8 || r.b >= 30;
}
export const noteFailure = async (email, ip) =>
  (await db()).query('INSERT INTO login_failures(key) VALUES ($1),($2)', ['e:' + email, 'i:' + ip]);
export const clearFailures = async (email) => (await db()).query('DELETE FROM login_failures WHERE key=$1', ['e:' + email]);
