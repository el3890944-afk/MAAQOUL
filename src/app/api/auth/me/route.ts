import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح بالوصول",
        },
        {
          status: 401,
        },
      );
    }

    const payload = verifyAccessToken(accessToken);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "رمز الدخول غير صالح",
        },
        {
          status: 401,
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      include: {
        city: true,
        craftsmanProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "المستخدم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    const { password, ...userData } = user;

    return NextResponse.json(
      {
        success: true,
        user: userData,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Me Route Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ أثناء جلب بيانات المستخدم",
      },
      {
        status: 500,
      },
    );
  }
}
