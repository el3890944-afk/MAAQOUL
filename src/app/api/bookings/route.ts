import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { bookingSchema } from "@/lib/validations";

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
// GET BOOKINGS
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const status = searchParams.get("status") || undefined;
    const customerId = searchParams.get("customerId") || undefined;
    const craftsmanId = searchParams.get("craftsmanId") || undefined;

    const skip = (page - 1) * limit;

    const where = {
      ...(status && {
        status: status as any,
      }),

      ...(customerId && {
        customerId,
      }),

      ...(craftsmanId && {
        craftsmanId,
      }),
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
              avatar: true,
            },
          },

          craftsman: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
          },

          service: {
            include: {
              images: {
                where: {
                  deletedAt: null,
                },
                orderBy: {
                  order: "asc",
                },
              },
            },
          },

          city: true,
          payment: true,
          review: true,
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
// CREATE BOOKING
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    // يسمح فقط للعميل بإنشاء الحجز
    if (payload.role !== "CUSTOMER") {
      return NextResponse.json(
        {
          success: false,
          message: "العملاء فقط يمكنهم إنشاء حجز",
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

    // التحقق من الخدمة

    const service = await prisma.service.findFirst({
      where: {
        id: data.serviceId,
        isActive: true,
        deletedAt: null,
      },
    });

    if (!service) {
      return NextResponse.json(
        {
          success: false,
          message: "الخدمة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    // إنشاء الحجز

    const booking = await prisma.booking.create({
      data: {
        customerId: payload.userId,

        craftsmanId: service.craftsmanId,

        serviceId: service.id,

        cityId: data.cityId,

        address: data.address,

        scheduledDate: new Date(data.scheduledDate),

        notes: data.notes,

        totalPrice: service.price,

        status: "PENDING",
      },

      include: {
        service: true,

        customer: true,

        craftsman: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء الحجز بنجاح",
        data: booking,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء إنشاء الحجز",
      },
      {
        status: 500,
      },
    );
  }
}
