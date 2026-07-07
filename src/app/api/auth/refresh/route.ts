import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyRefreshToken, generateAccessToken } from "@/lib/jwt";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get("refreshToken")?.value;

    if (!refreshToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh Token غير موجود",
        },
        {
          status: 401,
        },
      );
    }

    const payload = verifyRefreshToken(refreshToken);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh Token غير صالح",
        },
        {
          status: 401,
        },
      );
    }

    const session = await prisma.session.findUnique({
      where: {
        refreshToken,
      },
    });

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Session غير موجودة",
        },
        {
          status: 401,
        },
      );
    }

    if (session.revokedAt) {
      return NextResponse.json(
        {
          success: false,
          message: "Session ملغاة",
        },
        {
          status: 401,
        },
      );
    }

    if (session.expiresAt < new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "انتهت صلاحية Session",
        },
        {
          status: 401,
        },
      );
    }

    const accessToken = generateAccessToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "تم تحديث Access Token",
    });

    response.cookies.set({
      name: "accessToken",
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });

    return response;
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ أثناء تحديث Access Token",
      },
      {
        status: 500,
      },
    );
  }
}
