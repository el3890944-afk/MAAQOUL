import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // السماح بصفحات المصادقة والملفات العامة
  if (
    pathname === "/" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  // حماية الصفحات
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/customer") ||
    pathname.startsWith("/craftsman")
  ) {
    if (!accessToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      const payload = verifyAccessToken(accessToken);

      if (!payload) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      // حماية لوحة الإدارة
      if (pathname.startsWith("/admin") && payload.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }

      // حماية لوحة الحرفي
      if (pathname.startsWith("/craftsman") && payload.role !== "CRAFTSMAN") {
        return NextResponse.redirect(new URL("/", request.url));
      }

      // حماية لوحة العميل
      if (pathname.startsWith("/customer") && payload.role !== "CUSTOMER") {
        return NextResponse.redirect(new URL("/", request.url));
      }

      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/admin/:path*",
    "/customer/:path*",
    "/craftsman/:path*",
    "/profile/:path*",
    "/settings/:path*",
  ],
};
