import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { citySchema } from "@/lib/validations";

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

  if (payload.role !== "ADMIN") {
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
// GET
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const search = searchParams.get("search")?.trim() || "";

    const countryId = searchParams.get("countryId")?.trim();

    const skip = (page - 1) * limit;

    const where = {
      isActive: true,

      ...(countryId && {
        countryId,
      }),

      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            slug: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            region: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    const [cities, total] = await Promise.all([
      prisma.city.findMany({
        where,

        include: {
          country: true,
        },

        orderBy: [
          {
            name: "asc",
          },
        ],

        skip,

        take: limit,
      }),

      prisma.city.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,

      data: cities,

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
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب المدن",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// POST
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    const body = await request.json();

    const result = citySchema.safeParse(body);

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

    // التأكد من وجود الدولة

    const country = await prisma.country.findUnique({
      where: {
        id: data.countryId,
      },
    });

    if (!country) {
      return NextResponse.json(
        {
          success: false,
          message: "الدولة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    // منع التكرار

    const exists = await prisma.city.findFirst({
      where: {
        name: {
          equals: data.name,
          mode: "insensitive",
        },
        countryId: data.countryId,
      },
    });

    if (exists) {
      return NextResponse.json(
        {
          success: false,
          message: "المدينة موجودة مسبقًا داخل هذه الدولة",
        },
        {
          status: 409,
        },
      );
    }

    const city = await prisma.city.create({
      data: {
        name: data.name,
        slug: data.slug.toLowerCase(),
        region: data.region,
        countryId: data.countryId,
        latitude: data.latitude,
        longitude: data.longitude,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء المدينة بنجاح",
        data: city,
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
            : "حدث خطأ أثناء إنشاء المدينة",
      },
      {
        status: 500,
      },
    );
  }
}
