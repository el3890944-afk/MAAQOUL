import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { serviceSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const skip = (page - 1) * limit;

    const services = await prisma.service.findMany({
      where: {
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
          where: { deletedAt: null },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    });

    const total = await prisma.service.count({
      where: {
        deletedAt: null,
        isActive: true,
      },
    });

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
        message: "حدث خطأ أثناء جلب الخدمات",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // ==========================
    // التحقق من تسجيل الدخول
    // ==========================
    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "يجب تسجيل الدخول" },
        { status: 401 },
      );
    }

    const payload = verifyAccessToken(token);

    if (!payload) {
      return NextResponse.json(
        { success: false, message: "رمز الدخول غير صالح" },
        { status: 401 },
      );
    }

    // ==========================
    // السماح للحرفيين فقط
    // ==========================
    if (payload.role !== "CRAFTSMAN") {
      return NextResponse.json(
        { success: false, message: "غير مصرح لك بإضافة خدمة" },
        { status: 403 },
      );
    }

    // ==========================
    // قراءة البيانات
    // ==========================
    const body = await request.json();

    // ==========================
    // التحقق بواسطة Zod
    // ==========================
    const result = serviceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, errors: result.error.flatten() },
        { status: 400 },
      );
    }

    const data = result.data;

    // ==========================
    // التأكد من وجود الحرفي
    // ==========================
    const craftsman = await prisma.craftsmanProfile.findUnique({
      where: { userId: payload.userId },
    });

    if (!craftsman) {
      return NextResponse.json(
        { success: false, message: "لم يتم العثور على حساب الحرفي" },
        { status: 404 },
      );
    }

    // ==========================
    // بناء slug آمن (يدعم العربية والإنجليزية)
    // ==========================
    const baseSlug = data.title
      .trim()
      .toLowerCase()
      .replace(/[^\w\u0600-\u06FF\s-]/g, "")
      .replace(/\s+/g, "-");

    const slug = `${baseSlug}-${Date.now()}`;

    // ==========================
    // إنشاء الخدمة
    // ==========================
    const service = await prisma.service.create({
      data: {
        craftsmanId: craftsman.id,
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        cityId: data.cityId,
        price: data.price,
        priceType: data.priceType,
        estimatedDuration: data.estimatedDuration,
        slug,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء الخدمة بنجاح",
        data: service,
      },
      { status: 201 },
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
          message: "القسم أو المدينة المحددة غير موجودة",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "حدث خطأ أثناء إنشاء الخدمة",
      },
      { status: 500 },
    );
  }
}
