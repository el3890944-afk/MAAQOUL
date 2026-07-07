import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { reviewSchema } from "@/lib/validations";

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
        { status: 401 },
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
        { status: 401 },
      ),
    };
  }

  return { payload };
}

// ============================================================================
// GET REVIEWS
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const serviceId = searchParams.get("serviceId") || undefined;
    const craftsmanId = searchParams.get("craftsmanId") || undefined;
    const rating = searchParams.get("rating");

    const skip = (page - 1) * limit;

    const where = {
      ...(serviceId && { serviceId }),
      ...(craftsmanId && { craftsmanId }),
      ...(rating && { rating: Number(rating) }),
    };

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          service: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
          booking: {
            select: {
              id: true,
              status: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      prisma.review.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: reviews,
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
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء جلب التقييمات",
      },
      { status: 500 },
    );
  }
}

// ============================================================================
// CREATE REVIEW
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    if (payload.role !== "CUSTOMER") {
      return NextResponse.json(
        {
          success: false,
          message: "العملاء فقط يمكنهم إضافة تقييم",
        },
        { status: 403 },
      );
    }

    const body = await request.json();

    const result = reviewSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const data = result.data;

    // التأكد من وجود الحجز
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: {
        review: true,
        service: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          message: "الحجز غير موجود",
        },
        { status: 404 },
      );
    }

    // التأكد أن العميل هو صاحب الحجز
    if (booking.customerId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح لك",
        },
        { status: 403 },
      );
    }

    // يسمح بالتقييم بعد اكتمال الحجز فقط
    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكن تقييم خدمة قبل اكتمال الحجز",
        },
        { status: 400 },
      );
    }

    // منع التقييم المكرر
    if (booking.review) {
      return NextResponse.json(
        {
          success: false,
          message: "لقد قمت بتقييم هذا الحجز مسبقًا",
        },
        { status: 409 },
      );
    }

    // إنشاء التقييم
    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId: booking.customerId,
        serviceId: booking.serviceId,
        craftsmanId: booking.craftsmanId,
        rating: data.rating,
        comment: data.comment,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إضافة التقييم بنجاح",
        data: review,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء إنشاء التقييم",
      },
      { status: 500 },
    );
  }
}
