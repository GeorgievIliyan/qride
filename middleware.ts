import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isApiAuthRoute = nextUrl.pathname.startsWith('/api/auth');
  const isPublicRoute = nextUrl.pathname === '/login';

  // 1. Allow all API auth routes (login, logout, etc.)
  if (isApiAuthRoute) return;

  // 2. Redirect logged-in users away from /login
  if (isPublicRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL('/dashboard', nextUrl));
    }
    return;
  }

  // 3. Protect all other routes
  if (!isLoggedIn) {
    return Response.redirect(new URL('/login', nextUrl));
  }
});

export const config = {
  // Updated matcher to be more performant
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};