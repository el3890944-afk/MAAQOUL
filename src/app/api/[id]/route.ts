import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { serviceSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const service = await prisma.service.findFirst({
      where: {
        id,
        deletedAt: null,
        isActive: true,
      },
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
                avatar: true,
              },
            },
          },
        },
        images: {
          where: {
            deletedAt: null,
          },
          orderBy: {
            order: "asc",
          },
        },
        reviews: {
          where: {
            deletedAt: null,
          },
          include: {
            customer: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        },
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
    return NextResponse.json(
      {
        success: true,
        data: service,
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
        message: "حدث خطأ أثناء جلب الخدمة",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    // ==========================
    // التحقق من تسجيل الدخول
    // ==========================

    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "يجب تسجيل الدخول",
        },
        {
          status: 401,
        },
      );
    }

    const payload = verifyAccessToken(token);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "رمز الدخول غير صالح",
        },
        {
          status: 401,
        },
      );
    }

    // ==========================
    // السماح للحرفيين فقط
    // ==========================

    if (payload.role !== "CRAFTSMAN") {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح لك",
        },
        {
          status: 403,
        },
      );
    }

    // ==========================
    // التحقق من وجود الخدمة
    // ==========================

    const service = await prisma.service.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        craftsman: true,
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

    // ==========================
    // التحقق من ملكية الخدمة
    // ==========================

    if (service.craftsman.userId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكنك تعديل هذه الخدمة",
        },
        {
          status: 403,
        },
      );
    }

    // ==========================
    // قراءة البيانات
    // ==========================

    const body = await request.json();

    const result = serviceSchema.safeParse(body);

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

    // ==========================
    // تحديث الخدمة
    // ==========================

    const updatedService = await prisma.service.update({
      where: {
        id,
      },
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        cityId: data.cityId,
        price: data.price,
        priceType: data.priceType,
        estimatedDuration: data.estimatedDuration,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم تحديث الخدمة بنجاح",
        data: updatedService,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "القسم أو المدينة غير موجودة",
        },
        {
          status: 400,
        },
      );
    }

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

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    // ==========================
    // التحقق من تسجيل الدخول
    // ==========================

    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "يجب تسجيل الدخول",
        },
        {
          status: 401,
        },
      );
    }

    const payload = verifyAccessToken(token);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "رمز الدخول غير صالح",
        },
        {
          status: 401,
        },
      );
    }

    // ==========================
    // السماح للحرفيين أو الأدمن فقط
    // ==========================

    if (payload.role !== "CRAFTSMAN" && payload.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح لك",
        },
        {
          status: 403,
        },
      );
    }

    // ==========================
    // البحث عن الخدمة
    // ==========================

    const service = await prisma.service.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        craftsman: true,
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

    // ==========================
    // التحقق من الملكية
    // ==========================

    if (
      payload.role !== "ADMIN" &&
      service.craftsman.userId !== payload.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "لا يمكنك حذف هذه الخدمة",
        },
        {
          status: 403,
        },
      );
    }

    // ==========================
    // Soft Delete
    // ==========================

    await prisma.service.update({
      where: {
        id,
      },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم حذف الخدمة بنجاح",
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
          error instanceof Error ? error.message : "حدث خطأ أثناء حذف الخدمة",
      },
      {
        status: 500,
      },
    );
  }
}
