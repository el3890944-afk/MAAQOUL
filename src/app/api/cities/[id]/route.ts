import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { citySchema } from "@/lib/validations";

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

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    const city = await prisma.city.findUnique({
      where: {
        id,
      },
      include: {
        country: true,
      },
    });

    if (!city) {
      return NextResponse.json(
        {
          success: false,
          message: "المدينة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,
      data: city,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب المدينة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// PUT
// ============================================================================

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    const { id } = await params;

    const city = await prisma.city.findUnique({
      where: {
        id,
      },
    });

    if (!city) {
      return NextResponse.json(
        {
          success: false,
          message: "المدينة غير موجودة",
        },
        {
          status: 404,
        },
      );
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

    const exists = await prisma.city.findFirst({
      where: {
        id: {
          not: id,
        },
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
          message: "يوجد مدينة بنفس الاسم داخل هذه الدولة",
        },
        {
          status: 409,
        },
      );
    }

    const updated = await prisma.city.update({
      where: {
        id,
      },
      data: {
        name: data.name,
        slug: data.slug.toLowerCase(),
        region: data.region,
        countryId: data.countryId,
        latitude: data.latitude,
        longitude: data.longitude,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث المدينة بنجاح",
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
            : "حدث خطأ أثناء تحديث المدينة",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================================
// DELETE
// ============================================================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    const { id } = await params;

    const city = await prisma.city.findUnique({
      where: {
        id,
      },
    });

    if (!city) {
      return NextResponse.json(
        {
          success: false,
          message: "المدينة غير موجودة",
        },
        {
          status: 404,
        },
      );
    }

    const servicesCount = await prisma.service.count({
      where: {
        cityId: id,
        deletedAt: null,
      },
    });

    if (servicesCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكن حذف المدينة لأنها مرتبطة بخدمات",
        },
        {
          status: 400,
        },
      );
    }

    const bookingsCount = await prisma.booking.count({
      where: {
        cityId: id,
      },
    });

    if (bookingsCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكن حذف المدينة لأنها مرتبطة بحجوزات",
        },
        {
          status: 400,
        },
      );
    }

    await prisma.city.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف المدينة بنجاح",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف المدينة",
      },
      {
        status: 500,
      },
    );
  }
}
