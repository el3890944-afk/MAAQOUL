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
// GET Messages
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const { searchParams } = new URL(request.url);

    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json(
        {
          success: false,
          message: "conversationId مطلوب",
        },
        {
          status: 400,
        },
      );
    }

    const messages = await prisma.message.findMany({
      where: {
        conversationId,
      },

      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },

      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الرسائل",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// POST Message
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const body = await request.json();

    const { conversationId, content } = body;

    if (!conversationId || !content) {
      return NextResponse.json(
        {
          success: false,
          message: "جميع الحقول مطلوبة",
        },
        {
          status: 400,
        },
      );
    }

    const conversation = await prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
    });

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          message: "المحادثة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    // يسمح فقط لأطراف المحادثة أو الأدمن

    if (
      payload.role !== "ADMIN" &&
      conversation.customerId !== payload.userId &&
      conversation.craftsmanId !== payload.userId
    ) {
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

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: payload.userId,
        content,
      },
    });

    await prisma.conversation.update({
      where: {
        id: conversationId,
      },
      data: {
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إرسال الرسالة",
        data: message,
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
            : "حدث خطأ أثناء إرسال الرسالة",
      },
      {
        status: 500,
      },
    );
  }
}
