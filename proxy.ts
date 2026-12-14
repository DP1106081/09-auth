import { parseSetCookie } from 'cookie';
import { NextRequest, NextResponse } from 'next/server';
import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some(route => pathname === route || pathname.startsWith(`${route}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateRoute = matchesRoute(pathname, privateRoutes);
  const isPublicRoute = matchesRoute(pathname, publicRoutes);

  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;

  let isAuthenticated = Boolean(accessToken);
  const refreshedCookies: ReturnType<typeof parseSetCookie>[] = [];

  if (!accessToken && refreshToken) {
    try {
      const cookieHeader = request.headers.get('cookie') ?? '';
      const sessionResponse = await checkSession(cookieHeader);
      const sessionData = sessionResponse.data;

      isAuthenticated = Boolean(
        sessionData && (!('success' in sessionData) || sessionData.success)
      );

      if (isAuthenticated) {
        const setCookie = sessionResponse.headers['set-cookie'];
        const cookieArray = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];

        for (const cookieString of cookieArray) {
          const parsed = parseSetCookie(cookieString);

          if (parsed.value) {
            refreshedCookies.push(parsed);
            request.cookies.set(parsed.name, parsed.value);
          }
        }
      }
    } catch {
      isAuthenticated = false;
    }
  }

  let response: NextResponse;

  if (isPrivateRoute && !isAuthenticated) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (isPublicRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL('/profile', request.url));
  } else {
    response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });
  }

  for (const cookie of refreshedCookies) {
    if (cookie.value) {
      response.cookies.set(cookie.name, cookie.value, cookie);
    }
  }

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
