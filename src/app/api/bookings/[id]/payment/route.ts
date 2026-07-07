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
// CREATE / UPDATE PAYMENT
// ============================================================================

export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const body = await request.json();

    const { paymentMethod, transactionId } = body;

    const booking = await prisma.booking.findUnique({
      where: {
        id,
      },
      include: {
        payment: true,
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

    // يسمح فقط للعميل أو الأدمن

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

    // منع إنشاء عملية دفع ثانية

    if (booking.payment) {
      return NextResponse.json(
        {
          success: false,
          message: "تم إنشاء عملية الدفع مسبقًا",
        },
        {
          status: 409,
        },
      );
    }

    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,

        amount: booking.totalPrice,

        method: paymentMethod,

        transactionId,

        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء عملية الدفع",
        data: payment,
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
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء إنشاء عملية الدفع",
      },
      {
        status: 500,
      },
    );
  }
}
