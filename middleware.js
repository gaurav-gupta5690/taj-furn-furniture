import { loggedIn } from './lib/auth.js';

export const config = { matcher: ['/admin', '/admin/:path*'] };

export default async function middleware(request) {
  if (await loggedIn(request)) return;
  return Response.redirect(new URL('/login', request.url), 302);
}
