import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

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
// GET Conversations
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          {
            customerId: payload.userId,
          },
          {
            craftsmanId: payload.userId,
          },
        ],
      },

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

        booking: true,

        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },

      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء جلب المحادثات",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// CREATE Conversation
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const body = await request.json();

    const { bookingId } = body;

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

    const existingConversation = await prisma.conversation.findUnique({
      where: {
        bookingId,
      },
    });

    if (existingConversation) {
      return NextResponse.json({
        success: true,
        data: existingConversation,
      });
    }

    const conversation = await prisma.conversation.create({
      data: {
        bookingId,

        customerId: booking.customerId,

        craftsmanId: booking.craftsmanId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء المحادثة",
        data: conversation,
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
            : "حدث خطأ أثناء إنشاء المحادثة",
      },
      {
        status: 500,
      },
    );
  }
}
