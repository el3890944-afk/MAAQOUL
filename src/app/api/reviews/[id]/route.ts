import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { reviewSchema } from "@/lib/validations";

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
// GET REVIEW
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    const review = await prisma.review.findUnique({
      where: {
        id,
      },

      include: {
        customer: true,
        booking: true,
        service: true,
      },
    });

    if (!review) {
      return NextResponse.json(
        {
          success: false,
          message: "التقييم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,
      data: review,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب التقييم",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE REVIEW
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const review = await prisma.review.findUnique({
      where: {
        id,
      },
    });

    if (!review) {
      return NextResponse.json(
        {
          success: false,
          message: "التقييم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && review.customerId !== payload.userId) {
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

    const result = reviewSchema.safeParse({
      ...body,
      bookingId: review.bookingId,
    });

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

    const updated = await prisma.review.update({
      where: {
        id,
      },

      data: {
        rating: data.rating,
        comment: data.comment,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث التقييم",
      data: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء تحديث التقييم",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE REVIEW
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const review = await prisma.review.findUnique({
      where: {
        id,
      },
    });

    if (!review) {
      return NextResponse.json(
        {
          success: false,
          message: "التقييم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && review.customerId !== payload.userId) {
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

    await prisma.review.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف التقييم",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف التقييم",
      },
      {
        status: 500,
      },
    );
  }
}
