import { NextRequest, NextResponse } from "next/server";

import { verifyAccessToken } from "@/lib/jwt";

export async function requireAuth(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;

  if (!token) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "يجب تسجيل الدخول",
        },
        {
          status: 401,
        },
      ),
    };
  }

  const payload = verifyAccessToken(token);

  if (!payload) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "رمز الدخول غير صالح",
        },
        {
          status: 401,
        },
      ),
    };
  }

  return { payload };
}

export async function requireAdmin(request: NextRequest) {
  const auth = await requireAuth(request);

  if ("error" in auth) {
    return auth;
  }

  if (auth.payload.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "غير مصرح",
        },
        {
          status: 403,
        },
      ),
    };
  }

  return auth;
}
