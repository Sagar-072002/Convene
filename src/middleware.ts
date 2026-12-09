import { NextResponse, type NextRequest } from "next/server";

import { AUTH_ROUTES, SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { verifySessionToken } from "@/lib/auth/token";

const PROTECTED_PREFIXES = ["/dashboard"];
const GUEST_ONLY_PATHS: string[] = [AUTH_ROUTES.login, AUTH_ROUTES.register];

/**
 * Optimistic gate on the session cookie only. Real authorization (active
 * account, resource ownership) is enforced again on the server per request.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (isProtected && !session) {
    return NextResponse.redirect(new URL(AUTH_ROUTES.login, request.url));
  }
  if (GUEST_ONLY_PATHS.includes(pathname) && session) {
    return NextResponse.redirect(new URL(AUTH_ROUTES.afterLogin, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
