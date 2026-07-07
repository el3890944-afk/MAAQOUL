import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================================================
// Authentication Helper
// ============================================================================

async function requireAuth(request: NextRequest) {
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

// ============================================================================
// PATCH BOOKING STATUS
// ============================================================================

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const body = await request.json();

    const { status } = body;

    const booking = await prisma.booking.findUnique({
      where: {
        id,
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

    // ============================================================
    // صلاحيات تغيير الحالة
    // ============================================================

    if (
      payload.role !== "ADMIN" &&
      booking.craftsmanId !== payload.userId &&
      booking.customerId !== payload.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح لك",
        },
        {
          status: 403,
        },
      );
    }

    // ============================================================
    // الحالات المسموحة
    // ============================================================

    const allowedStatuses = [
      "PENDING",
      "ACCEPTED",
      "IN_PROGRESS",
      "COMPLETED",
      "CANCELLED",
      "REJECTED",
    ];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "حالة الحجز غير صحيحة",
        },
        {
          status: 400,
        },
      );
    }

    // ============================================================
    // تحديث الحالة
    // ============================================================

    const updatedBooking = await prisma.booking.update({
      where: {
        id,
      },
      data: {
        status,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث حالة الحجز بنجاح",
      data: updatedBooking,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء تحديث حالة الحجز",
      },
      {
        status: 500,
      },
    );
  }
}
