import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { countrySchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/* ============================================================================
   GET COUNTRY
============================================================================ */

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    const country = await prisma.country.findUnique({
      where: {
        id,
      },
      include: {
        cities: {
          where: {
            isActive: true,
          },
          orderBy: {
            name: "asc",
          },
        },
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

    return NextResponse.json(
      {
        success: true,
        data: country,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء جلب الدولة",
      },
      {
        status: 500,
      },
    );
  }
}

/* ============================================================================
   UPDATE COUNTRY
============================================================================ */

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    // ==========================
    // التحقق من تسجيل الدخول و ADMIN
    // ==========================

    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    // ==========================
    // قراءة البيانات
    // ==========================

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "بيانات الطلب غير صالحة",
        },
        {
          status: 400,
        },
      );
    }

    const result = countrySchema.safeParse(body);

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

    const data = {
      ...result.data,
      code: result.data.code.toUpperCase(),
    };

    const country = await prisma.country.findUnique({
      where: {
        id,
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

    // ==========================
    // التحقق من التكرار (غير حساس لحالة الأحرف، باستثناء الدولة الحالية)
    // ==========================

    const duplicated = await prisma.country.findFirst({
      where: {
        id: {
          not: id,
        },
        OR: [
          {
            name: {
              equals: data.name,
              mode: "insensitive",
            },
          },
          {
            code: {
              equals: data.code,
              mode: "insensitive",
            },
          },
        ],
      },
    });

    if (duplicated) {
      return NextResponse.json(
        {
          success: false,
          message: "اسم أو كود الدولة موجود مسبقًا",
        },
        {
          status: 409,
        },
      );
    }

    // ملاحظة: currencyCode و phoneCode مطلوبان من العميل، بلا fallback هنا.
    const updated = await prisma.country.update({
      where: {
        id,
      },
      data: {
        name: data.name,
        code: data.code,
        currencyCode: data.currency,
        phoneCode: data.phoneCode,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم تحديث الدولة",
        data: updated,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء التحديث",
      },
      {
        status: 500,
      },
    );
  }
}

/* ============================================================================
   DELETE COUNTRY
============================================================================ */

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    // ==========================
    // التحقق من تسجيل الدخول و ADMIN
    // ==========================

    const auth = await requireAdmin(request);

    if (auth.error) {
      return auth.error;
    }

    const country = await prisma.country.findUnique({
      where: {
        id,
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

    const citiesCount = await prisma.city.count({
      where: {
        countryId: id,
      },
    });

    if (citiesCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكن حذف الدولة لأنها تحتوي على مدن",
        },
        {
          status: 400,
        },
      );
    }

    await prisma.country.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم حذف الدولة",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "حدث خطأ أثناء الحذف",
      },
      {
        status: 500,
      },
    );
  }
}
