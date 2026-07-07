import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

// ============================================================================
// Helper
// ============================================================================

async function requireAdmin(request: NextRequest) {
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

  if (payload.role !== "ADMIN") {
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

  return { payload };
}

// ============================================================================
// GET Dashboard Statistics
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    const [
      users,
      customers,
      craftsmen,
      services,
      bookings,
      reviews,
      conversations,
      notifications,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({
        where: {
          role: "CUSTOMER",
        },
      }),

      prisma.user.count({
        where: {
          role: "CRAFTSMAN",
        },
      }),

      prisma.service.count({
        where: {
          deletedAt: null,
        },
      }),

      prisma.booking.count(),

      prisma.review.count(),

      prisma.conversation.count(),

      prisma.notification.count(),
    ]);

    return NextResponse.json({
      success: true,

      data: {
        users,
        customers,
        craftsmen,
        services,
        bookings,
        reviews,
        conversations,
        notifications,
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء تحميل لوحة التحكم",
      },
      {
        status: 500,
      },
    );
  }
}
