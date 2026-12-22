import { put } from '@vercel/blob';
import { loggedIn } from '../lib/auth.js';

export async function POST(request) {
  if (!(await loggedIn(request))) return Response.json({ error: 'Please log in' }, { status: 401 });
  const type = request.headers.get('content-type') || '';
  if (!/^image\/(webp|jpeg|png)$/.test(type)) return Response.json({ error: 'Only images are allowed' }, { status: 400 });
  try {
    const body = await request.arrayBuffer();
    const blob = await put(`uploads/image.${type.split('/')[1]}`, body, { access: 'public', addRandomSuffix: true, contentType: type });
    return Response.json({ url: blob.url });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
