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
// GET MESSAGE
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const message = await prisma.message.findUnique({
      where: {
        id,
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

        conversation: true,
      },
    });

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "الرسالة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    const conversation = message.conversation;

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
      data: message,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الرسالة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE MESSAGE
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const message = await prisma.message.findUnique({
      where: {
        id,
      },
    });

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "الرسالة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && message.senderId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكنك تعديل رسالة لا تملكها",
        },
        {
          status: 403,
        },
      );
    }

    const body = await request.json();

    const updated = await prisma.message.update({
      where: {
        id,
      },
      data: {
        content: body.content,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تعديل الرسالة",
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
            : "حدث خطأ أثناء تعديل الرسالة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE MESSAGE
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const message = await prisma.message.findUnique({
      where: {
        id,
      },
    });

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "الرسالة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && message.senderId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكنك حذف رسالة لا تملكها",
        },
        {
          status: 403,
        },
      );
    }

    await prisma.message.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف الرسالة",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف الرسالة",
      },
      {
        status: 500,
      },
    );
  }
}
