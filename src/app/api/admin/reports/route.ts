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

  if (!payload || payload.role !== "ADMIN") {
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
// REPORTS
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
      activeServices,
      bookings,
      completedBookings,
      cancelledBookings,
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

      prisma.service.count(),

      prisma.service.count({
        where: {
          isActive: true,
          deletedAt: null,
        },
      }),

      prisma.booking.count(),

      prisma.booking.count({
        where: {
          status: "COMPLETED",
        },
      }),

      prisma.booking.count({
        where: {
          status: "CANCELLED",
        },
      }),

      prisma.review.count(),

      prisma.conversation.count(),

      prisma.notification.count(),
    ]);

    const averageRating = await prisma.review.aggregate({
      _avg: {
        rating: true,
      },
    });

    const revenue = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "PAID",
      },
    });

    return NextResponse.json({
      success: true,

      data: {
        users,

        customers,

        craftsmen,

        services,

        activeServices,

        bookings,

        completedBookings,

        cancelledBookings,

        reviews,

        conversations,

        notifications,

        averageRating: averageRating._avg.rating ?? 0,

        totalRevenue: revenue._sum.amount ?? 0,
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
            : "حدث خطأ أثناء إنشاء التقرير",
      },
      {
        status: 500,
      },
    );
  }
}
