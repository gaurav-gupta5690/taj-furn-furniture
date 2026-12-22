export function POST() {
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': 'taj=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' } });
}
