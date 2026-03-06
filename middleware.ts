import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminJwt, adminCookieName } from "./lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Allow login page
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get(adminCookieName())?.value || "";
    const payload = token ? await verifyAdminJwt(token) : null;
    if (!payload) {
      const loginUrl = new URL("/admin/login", req.url);
      return NextResponse.redirect(loginUrl);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
