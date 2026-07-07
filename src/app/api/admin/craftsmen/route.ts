import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";

// ============================================================================
// Helper
// ============================================================================

async function requireAdmin(request: NextRequest) {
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

  if (!payload || payload.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "غير مصرح",
        },
        {
          status: 403,
        },
      ),
    };
  }

  return { payload };
}

// ============================================================================
// GET Craftsmen
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const search = searchParams.get("search")?.trim() || "";

    const skip = (page - 1) * limit;

    const where = {
      ...(search && {
        OR: [
          {
            businessName: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            user: {
              firstName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          },
          {
            user: {
              lastName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          },
        ],
      }),
    };

    const [craftsmen, total] = await Promise.all([
      prisma.craftsmanProfile.findMany({
        where,

        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true,
              isVerified: true,
              isBlocked: true,
            },
          },

          services: true,
        },

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),

      prisma.craftsmanProfile.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: craftsmen,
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
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الحرفيين",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE Craftsman Status
// ============================================================================

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const body = await request.json();

    const { userId, isVerified, isBlocked } = body;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "userId مطلوب",
        },
        {
          status: 400,
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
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

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },

      data: {
        ...(typeof isVerified === "boolean" && {
          isVerified,
        }),

        ...(typeof isBlocked === "boolean" && {
          isBlocked,
        }),
      },

      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isVerified: true,
        isBlocked: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث حالة الحرفي",
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء تحديث حالة الحرفي",
      },
      {
        status: 500,
      },
    );
  }
}
