import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';
 
export const routing = defineRouting({
  locales: ['en', 'am', 'om'],
  defaultLocale: 'en',
  // The language the user picked stays. The browser language must not replace it on resume.
  localeDetection: false,
  localeCookie: {
    maxAge: 60 * 60 * 24 * 365,
  },
});
 
export const {Link, redirect, usePathname, useRouter, getPathname} =
  createNavigation(routing);
