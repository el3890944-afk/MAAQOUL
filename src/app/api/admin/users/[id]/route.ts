import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { adminUpdateUserSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ============================================================================
// Helper
// ============================================================================

async function requireAdmin(request: NextRequest) {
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

  if (!payload || payload.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { success: false, message: "غير مصرح" },
        { status: 403 },
      ),
    };
  }

  return { payload };
}

// ============================================================================
// GET USER
// ============================================================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },

      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        isVerified: true,
        isBlocked: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "المستخدم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب المستخدم",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE USER
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const body = await request.json();

    const result = adminUpdateUserSchema.safeParse(body);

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

    const existing = await prisma.user.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "المستخدم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    const updated = await prisma.user.update({
      where: { id },

      data,

      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        isVerified: true,
        isBlocked: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث المستخدم",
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
            : "حدث خطأ أثناء تحديث المستخدم",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE USER
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const existing = await prisma.user.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "المستخدم غير موجود",
        },
        {
          status: 404,
        },
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف المستخدم",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف المستخدم",
      },
      {
        status: 500,
      },
    );
  }
}
