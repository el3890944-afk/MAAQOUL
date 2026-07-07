import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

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
// GET Conversation
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const conversation = await prisma.conversation.findUnique({
      where: {
        id,
      },
      include: {
        customer: true,

        craftsman: {
          include: {
            user: true,
          },
        },

        booking: true,

        messages: {
          orderBy: {
            createdAt: "asc",
          },
        },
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

    return NextResponse.json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب المحادثة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE Conversation
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) {
      return auth.error;
    }

    const payload = auth.payload;

    const { id } = await params;

    const conversation = await prisma.conversation.findUnique({
      where: {
        id,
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

    // يسمح بالحذف للأدمن فقط

    if (payload.role !== "ADMIN") {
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

    await prisma.conversation.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف المحادثة",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف المحادثة",
      },
      {
        status: 500,
      },
    );
  }
}
