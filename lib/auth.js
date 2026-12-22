// Login cookie banana aur check karna (middleware aur API dono use karte hain)
const enc = new TextEncoder();
async function sign(text) {
  const secret = `${process.env.ADMIN_USER}:${process.env.ADMIN_PASSWORD}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(text));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const configured = () => Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);
export async function makeCookie() {
  const exp = String(Date.now() + 8 * 3600 * 1000);
  return `taj=${exp}.${await sign(exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`;
}
export async function loggedIn(request) {
  if (!configured()) return false;
  const m = /(?:^|;\s*)taj=(\d+)\.([a-f0-9]+)/.exec(request.headers.get('cookie') || '');
  return Boolean(m) && Number(m[1]) > Date.now() && (await sign(m[1])) === m[2];
}
