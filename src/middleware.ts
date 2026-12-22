import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

const handleI18nRouting = createMiddleware(routing);
const LOCALES = new Set(['en', 'am', 'om']);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split('/')[1] || '';
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;

  // Unprefixed links such as /dashboard must keep the language the user chose.
  if (!LOCALES.has(firstSegment) && cookieLocale && LOCALES.has(cookieLocale)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? `/${cookieLocale}` : `/${cookieLocale}${pathname}`;
    return NextResponse.redirect(url);
  }

  const response = handleI18nRouting(request);

  // Security Headers to prevent ClickJacking and UI redressing
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Content-Security-Policy', "frame-ancestors 'self';");
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}
 
export const config = {
  // Match only internationalized pathnames
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|.*\\..*).*)'
  ]
};
