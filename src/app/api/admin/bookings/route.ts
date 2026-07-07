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
// GET BOOKINGS
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const status = searchParams.get("status") || undefined;

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,

        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },

          craftsman: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },

          service: {
            select: {
              id: true,
              title: true,
              price: true,
            },
          },

          city: true,
        },

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),

      prisma.booking.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الحجوزات",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE BOOKING STATUS
// ============================================================================

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const body = await request.json();

    const { bookingId, status } = body;

    if (!bookingId || !status) {
      return NextResponse.json(
        {
          success: false,
          message: "bookingId و status مطلوبان",
        },
        {
          status: 400,
        },
      );
    }

    const booking = await prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          message: "الحجز غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    const updated = await prisma.booking.update({
      where: {
        id: bookingId,
      },

      data: {
        status,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث حالة الحجز",
      data: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء تحديث الحجز",
      },
      {
        status: 500,
      },
    );
  }
}
