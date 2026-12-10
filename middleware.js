import { NextResponse } from 'next/server';
// Keep the Edge middleware bundle limited to signed JWT primitives. Importing
// jose's package root also pulls JWE decompression support that Edge does not
// provide, even though OPS never encrypts session tokens.
import { jwtVerify } from 'jose/jwt/verify';
import { SignJWT } from 'jose/jwt/sign';

const SESSION_COOKIE = 'ops_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const SESSION_RENEWAL_WINDOW_SECONDS = 60 * 60 * 24 * 7;
const encoder = new TextEncoder();

async function getValidSession(token) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !token) return null;
  try {
    const { payload } = await jwtVerify(token, encoder.encode(secret), { issuer: 'ops', audience: 'ops-web' });
    return payload;
  } catch {
    return null;
  }
}

async function renewSession(payload) {
  return new SignJWT({ githubEmailVerified: payload.githubEmailVerified === true, email: payload.email, name: payload.name, githubLogin: payload.githubLogin || '' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer('ops')
    .setAudience('ops-web')
    .setSubject(String(payload.sub))
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(encoder.encode(process.env.SESSION_SECRET));
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const authCookie = request.cookies.get(SESSION_COOKIE);

  // Check if running in Capacitor (Android app) - local server
  const host = request.headers.get('host') || '';
  const isLocalCapacitor = host.includes('localhost') || host.includes('127.0.0.1');

  // Allow static assets, images, next internal files, and auth API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth') ||
    pathname === '/login' ||
    pathname === '/about' ||
    pathname === '/demo' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // The product landing page is public. The workspace itself remains
  // authenticated on web; local Capacitor handling is retained for the
  // existing native shell until the release origin is migrated.
  if (pathname === '/') return NextResponse.next();

  // Skip authentication for local Capacitor/Android app
  if (isLocalCapacitor) {
    return NextResponse.next();
  }

  // The former student/startup modules are deliberately retired from Open
  // Thread. Their MongoDB collections are not touched; only old UI URLs move
  // people into the GitHub workspace.
  const retiredSurfaces = ['/books', '/college', '/forge', '/gate', '/gsoc', '/learning', '/life', '/meetings', '/people', '/projects', '/reviews', '/today'];
  if (retiredSurfaces.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    return NextResponse.redirect(new URL('/rexillar?view=my-work', request.url));
  }

  // If user is not authenticated, redirect to /login
  const session = await getValidSession(authCookie?.value);
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  const secondsUntilExpiry = (session.exp || 0) - Math.floor(Date.now() / 1000);
  if (secondsUntilExpiry < SESSION_RENEWAL_WINDOW_SECONDS) {
    response.cookies.set({
      name: SESSION_COOKIE,
      value: await renewSession(session),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
