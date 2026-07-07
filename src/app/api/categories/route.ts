import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/jwt";
import { categorySchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const search = searchParams.get("search")?.trim() || "";

    const skip = (page - 1) * limit;

    // فقط التصنيفات الرئيسية (بدون أب) — التصنيفات الفرعية تُعاد ضمن children
    const where = {
      deletedAt: null,
      isActive: true,
      parentId: null,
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
        ],
      }),
    };

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,

        include: {
          children: {
            where: {
              deletedAt: null,
              isActive: true,
            },
            orderBy: {
              sortOrder: "asc",
            },
          },
        },

        orderBy: [
          {
            sortOrder: "asc",
          },
          {
            name: "asc",
          },
        ],

        skip,

        take: limit,
      }),
      prisma.category.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,

      data: categories,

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
        message: "حدث خطأ أثناء جلب التصنيفات",
      },
      {
        status: 500,
      },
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
    // ADMIN فقط
    // ==========================

    if (payload.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "غير مصرح لك بإضافة تصنيف",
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

    const result = categorySchema.safeParse(body);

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
    // التأكد من وجود التصنيف الأب (إن وُجد) وأنه فعّال
    // ==========================

    if (data.parentId) {
      const parent = await prisma.category.findFirst({
        where: {
          id: data.parentId,
          deletedAt: null,
          isActive: true,
        },
      });

      if (!parent) {
        return NextResponse.json(
          {
            success: false,
            message: "التصنيف الأب غير موجود أو غير فعّال",
          },
          {
            status: 400,
          },
        );
      }
    }

    // ==========================
    // التأكد من عدم تكرار الاسم أو الـ slug (ضمن غير المحذوفة)
    // ==========================

    const existingCategory = await prisma.category.findFirst({
      where: {
        deletedAt: null,
        OR: [
          {
            name: data.name,
          },
          {
            slug: data.slug,
          },
        ],
      },
    });

    if (existingCategory) {
      return NextResponse.json(
        {
          success: false,
          message: "يوجد تصنيف بنفس الاسم أو الـ Slug",
        },
        {
          status: 409,
        },
      );
    }

    // ==========================
    // إنشاء التصنيف
    // ==========================

    try {
      const category = await prisma.category.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          image: data.image || null,
          icon: data.icon || null,
          sortOrder: data.sortOrder,
          parentId: data.parentId,
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: "تم إنشاء التصنيف بنجاح",
          data: category,
        },
        {
          status: 201,
        },
      );
    } catch (createError) {
      // تغطية حالة السباق (race condition) إن وُجد قيد فريد على name/slug في قاعدة البيانات
      if (
        typeof createError === "object" &&
        createError !== null &&
        "code" in createError &&
        createError.code === "P2002"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "يوجد تصنيف بنفس الاسم أو الـ Slug",
          },
          {
            status: 409,
          },
        );
      }

      throw createError;
    }
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "حدث خطأ أثناء إنشاء التصنيف",
      },
      {
        status: 500,
      },
    );
  }
}
