import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { bookingSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================================================
// Helper
// ============================================================================

async function requireAuth(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;

  if (!token) {
    return {
      error: NextResponse.json(
        { success: false, message: "يجب تسجيل الدخول" },
        { status: 401 },
      ),
    };
  }

  const payload = verifyAccessToken(token);

  if (!payload) {
    return {
      error: NextResponse.json(
        { success: false, message: "رمز الدخول غير صالح" },
        { status: 401 },
      ),
    };
  }

  return { payload };
}

// ============================================================================
// GET BOOKING
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },

      include: {
        customer: true,

        craftsman: {
          include: {
            user: true,
          },
        },

        service: {
          include: {
            images: true,
          },
        },

        city: true,

        payment: true,

        review: true,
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

    return NextResponse.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الحجز",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE BOOKING
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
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

    if (payload.role !== "ADMIN" && booking.customerId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح",
        },
        {
          status: 403,
        },
      );
    }

    const body = await request.json();

    const result = bookingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          errors: result.error.flatten(),
        },
        {
          status: 400,
        },
      );
    }

    const data = result.data;

    const updated = await prisma.booking.update({
      where: {
        id,
      },

      data: {
        cityId: data.cityId,
        address: data.address,
        scheduledDate: new Date(data.scheduledDate),
        notes: data.notes,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث الحجز",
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

// ============================================================================
// DELETE BOOKING
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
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

    if (payload.role !== "ADMIN" && booking.customerId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح",
        },
        {
          status: 403,
        },
      );
    }

    await prisma.booking.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف الحجز",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف الحجز",
      },
      {
        status: 500,
      },
    );
  }
}
