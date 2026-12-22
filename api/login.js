import { configured, makeCookie } from '../lib/auth.js';

export async function POST(request) {
  if (!configured()) return Response.json({ error: 'Set ADMIN_USER and ADMIN_PASSWORD in Vercel' }, { status: 500 });
  const { user, password } = await request.json().catch(() => ({}));
  if (user !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASSWORD) {
    await new Promise(r => setTimeout(r, 1500));
    return Response.json({ error: 'Wrong ID or password' }, { status: 401 });
  }
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': await makeCookie() } });
}
