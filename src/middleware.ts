import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";

export function middleware(request: NextRequest) {
  const profileId = request.cookies.get(PROFILE_COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;

  // Allow the root page (profile picker) always
  if (pathname === "/") return NextResponse.next();

  // If no profile selected, redirect to profile picker
  if (!profileId && pathname !== "/") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
};
