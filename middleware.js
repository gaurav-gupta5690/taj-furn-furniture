// Admin pages par password. ID/password Vercel ke Environment Variables se aate hain.
export const config = { matcher: ['/admin', '/admin/:path*'] };

export default function middleware(request) {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  if (user && pass && request.headers.get('authorization') === 'Basic ' + btoa(user + ':' + pass)) return;
  return new Response('Login required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="TAJ Admin"' },
  });
}
