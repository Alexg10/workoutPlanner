import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE, isValidAuthToken } from "@/lib/auth";

// Exact matches only. Manifest and icons are public so the PWA can be installed.
const PUBLIC_PATHS = ["/login", "/api/auth", "/manifest.webmanifest", "/icon", "/apple-icon"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // A Server Action can be POSTed to any URL, so public paths never allow one.
  const isServerAction = request.headers.has("next-action");

  if (PUBLIC_PATHS.includes(pathname) && !isServerAction) {
    return NextResponse.next();
  }

  if (!(await isValidAuthToken(request.cookies.get(AUTH_COOKIE)?.value))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico$).*)"],
};
