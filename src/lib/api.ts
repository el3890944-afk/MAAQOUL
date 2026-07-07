import { NextResponse } from "next/server";

// ============================================================================
// Success Response
// ============================================================================

export function successResponse(
  data: unknown = null,
  message = "تمت العملية بنجاح",
  status = 200,
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    {
      status,
    },
  );
}

// ============================================================================
// Error Response
// ============================================================================

export function errorResponse(
  message = "حدث خطأ",
  status = 500,
  errors?: unknown,
) {
  return NextResponse.json(
    {
      success: false,
      message,
      errors: errors ?? undefined,
    },
    {
      status,
    },
  );
}

// ============================================================================
// Pagination Response
// ============================================================================

export function paginatedResponse(
  data: unknown,
  page: number,
  limit: number,
  total: number,
  message = "تم جلب البيانات بنجاح",
) {
  return NextResponse.json({
    success: true,
    message,
    data,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
