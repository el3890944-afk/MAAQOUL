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
// GET Notification
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const notification = await prisma.notification.findUnique({
      where: {
        id,
      },
    });

    if (!notification) {
      return NextResponse.json(
        {
          success: false,
          message: "الإشعار غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && notification.userId !== payload.userId) {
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
      data: notification,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الإشعار",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE Notification
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const notification = await prisma.notification.findUnique({
      where: {
        id,
      },
    });

    if (!notification) {
      return NextResponse.json(
        {
          success: false,
          message: "الإشعار غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && notification.userId !== payload.userId) {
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

    const updated = await prisma.notification.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث الإشعار",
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
            : "حدث خطأ أثناء تحديث الإشعار",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE Notification
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAuth(request);

    if (auth.error) return auth.error;

    const payload = auth.payload;

    const { id } = await params;

    const notification = await prisma.notification.findUnique({
      where: {
        id,
      },
    });

    if (!notification) {
      return NextResponse.json(
        {
          success: false,
          message: "الإشعار غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    if (payload.role !== "ADMIN" && notification.userId !== payload.userId) {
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

    await prisma.notification.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف الإشعار",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف الإشعار",
      },
      {
        status: 500,
      },
    );
  }
}
