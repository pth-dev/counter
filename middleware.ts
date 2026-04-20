import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  defaultLocale,
  detectPreferredLocale,
  isLocale,
  locales,
} from "@/lib/i18n/config";

const LOCALE_HEADER_NAME = "x-locale";
const AUTH_TUNNEL_PATH = "/auth/postback/tunnel";

function nextWithLocaleHeader(request: NextRequest, locale: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER_NAME, locale);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

function isAuthTunnelPath(pathname: string) {
  if (pathname === AUTH_TUNNEL_PATH) {
    return true;
  }

  return locales.some((locale) => pathname === `/${locale}${AUTH_TUNNEL_PATH}`);
}

function getSafeTunnelRedirectTarget(request: NextRequest): URL | null {
  const rd = request.nextUrl.searchParams.get("rd");

  if (!rd || !rd.startsWith("/") || rd.startsWith("//")) {
    return null;
  }

  try {
    const target = new URL(rd, request.nextUrl.origin);

    if (target.origin !== request.nextUrl.origin) {
      return null;
    }

    if (isAuthTunnelPath(target.pathname)) {
      return null;
    }

    return target;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAuthTunnelPath(pathname)) {
    const target = getSafeTunnelRedirectTarget(request);

    if (target) {
      return NextResponse.redirect(target);
    }

    const fallback = request.nextUrl.clone();
    fallback.pathname = `/${defaultLocale}`;
    fallback.search = "";
    return NextResponse.redirect(fallback);
  }

  if (pathname === "/offline") {
    return nextWithLocaleHeader(request, defaultLocale);
  }

  const hasLocalePrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (hasLocalePrefix) {
    const localeSegment = pathname.split("/").filter(Boolean)[0] ?? "";
    const locale = isLocale(localeSegment) ? localeSegment : defaultLocale;

    return nextWithLocaleHeader(request, locale);
  }

  const locale = pathname === "/" ? detectPreferredLocale(request.headers.get("accept-language")) : defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname}`;

  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\..*).*)",
  ],
};