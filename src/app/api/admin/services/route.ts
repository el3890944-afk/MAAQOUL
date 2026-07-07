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
// GET SERVICES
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
      deletedAt: null,

      ...(search && {
        OR: [
          {
            title: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            description: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,

        include: {
          category: true,
          city: true,

          craftsman: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),

      prisma.service.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: services,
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
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الخدمات",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// UPDATE SERVICE STATUS
// ============================================================================

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const body = await request.json();

    const { serviceId, isActive } = body;

    if (!serviceId) {
      return NextResponse.json(
        {
          success: false,
          message: "serviceId مطلوب",
        },
        {
          status: 400,
        },
      );
    }

    const service = await prisma.service.findUnique({
      where: {
        id: serviceId,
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

    const updated = await prisma.service.update({
      where: {
        id: serviceId,
      },

      data: {
        isActive,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث الخدمة",
      data: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء تحديث الخدمة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE SERVICE
// ============================================================================

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const body = await request.json();

    const { serviceId } = body;

    if (!serviceId) {
      return NextResponse.json(
        {
          success: false,
          message: "serviceId مطلوب",
        },
        {
          status: 400,
        },
      );
    }

    const service = await prisma.service.findUnique({
      where: {
        id: serviceId,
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

    await prisma.service.update({
      where: {
        id: serviceId,
      },

      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف الخدمة",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف الخدمة",
      },
      {
        status: 500,
      },
    );
  }
}
