import { NextRequest, NextResponse } from "next/server";
type UserRole = "ADMIN" | "CUSTOMER" | "CRAFTSMAN";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { hashPassword } from "@/lib/password";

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
// GET USERS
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

    const role = searchParams.get("role") as UserRole | null;

    const search = searchParams.get("search")?.trim() || "";

    const skip = (page - 1) * limit;

    const where = {
      ...(role && { role }),

      ...(search && {
        OR: [
          {
            firstName: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            lastName: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,

        omit: {
          password: true,
        },

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),

      prisma.user.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,

      data: users,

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
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء جلب المستخدمين",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// CREATE USER
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) return auth.error;

    const body = await request.json();

    const existing = await prisma.user.findUnique({
      where: {
        email: body.email,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "البريد الإلكتروني مستخدم بالفعل",
        },
        {
          status: 409,
        },
      );
    }

    const password = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        password,
        role: body.role ?? "CUSTOMER",
      },

      omit: {
        password: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء المستخدم",
        data: user,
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
            : "حدث خطأ أثناء إنشاء المستخدم",
      },
      {
        status: 500,
      },
    );
  }
}
