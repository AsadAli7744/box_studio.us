import { NextResponse } from 'next/server';

const APEX_HOST = 'boxstudio.us';
const WWW_HOST = 'www.boxstudio.us';
const WWW_ORIGIN = `https://${WWW_HOST}`;

function hostnameOf(host = '') {
  return String(host).split(':')[0].toLowerCase();
}

function isFinalHost(host = '') {
  return hostnameOf(host).replace(/^www\./, '') === APEX_HOST;
}

function isStagingHost(host = '') {
  const normalized = hostnameOf(host);
  return (
    normalized.includes('railway.app') ||
    normalized.includes('localhost') ||
    normalized.includes('127.0.0.1') ||
    normalized.endsWith('.local')
  );
}

function canonicalPath(pathname = '/') {
  if (!pathname || pathname === '/') return '/';
  // Keep Next.js default: no trailing slash on content routes.
  return pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
}

function buildWwwUrl(request) {
  const path = canonicalPath(request.nextUrl.pathname);
  const search = request.nextUrl.search || '';
  return new URL(`${path}${search}`, WWW_ORIGIN);
}

export function middleware(request) {
  const host = request.headers.get('host') || '';
  const hostname = hostnameOf(host);
  const proto = (request.headers.get('x-forwarded-proto') || request.nextUrl.protocol || 'https')
    .replace(':', '')
    .toLowerCase();

  // Apex must permanently redirect to https://www while preserving the full path + query.
  // This only works when DNS for boxstudio.us points at Railway (not GoDaddy/AWS forwarding).
  if (hostname === APEX_HOST) {
    return NextResponse.redirect(buildWwwUrl(request), 301);
  }

  // Force HTTPS on www when a proxy still delivers plain HTTP.
  if (hostname === WWW_HOST && proto === 'http') {
    return NextResponse.redirect(buildWwwUrl(request), 301);
  }

  const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING;
  const response = NextResponse.next();

  // Never noindex the final domain. Staging hosts stay closed unless forced open.
  const blockIndexing =
    !isFinalHost(host) &&
    (allowIndexing === 'false' || (allowIndexing !== 'true' && isStagingHost(host)));

  if (blockIndexing) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noimageindex');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|assets/).*)'],
};
