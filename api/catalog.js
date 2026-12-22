import { put, list, del } from '@vercel/blob';
import { loggedIn } from '../lib/auth.js';

const versions = async () => (await list({ prefix: 'catalog/' })).blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));

export async function GET(request) {
  const fresh = new URL(request.url).searchParams.has('fresh');
  const headers = { 'Cache-Control': fresh ? 'no-store' : 'public, max-age=0, s-maxage=60' };
  try {
    const [latest] = await versions();
    if (!latest) return Response.json({ empty: true }, { headers });
    const res = await fetch(latest.url);
    if (!res.ok) throw new Error('read failed');
    return Response.json(await res.json(), { headers });
  } catch (e) {
    return Response.json({ error: 'Storage is not connected: ' + e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!(await loggedIn(request))) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const data = await request.json();
    if (!Array.isArray(data.categories) || !Array.isArray(data.products) || !Array.isArray(data.banners)) {
      return Response.json({ error: 'Invalid data' }, { status: 400 });
    }
    const old = await versions();
    await put(`catalog/${Date.now()}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
    if (old.length > 4) await del(old.slice(4).map(b => b.url)); // pichhle 5 backup rakhte hain
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
