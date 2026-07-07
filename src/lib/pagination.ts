// ============================================================================
// Pagination Params
// ============================================================================

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

// ============================================================================
// Pagination Meta
// ============================================================================

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// ============================================================================
// Get Pagination
// ============================================================================

export function getPagination(
  page?: string | null,
  limit?: string | null,
): PaginationParams {
  const currentPage = Math.max(1, Math.floor(Number(page)) || 1);

  const currentLimit = Math.min(
    50,
    Math.max(1, Math.floor(Number(limit)) || 10),
  );

  return {
    page: currentPage,
    limit: currentLimit,
    skip: (currentPage - 1) * currentLimit,
  };
}

// ============================================================================
// Pagination Metadata
// ============================================================================

export function getPaginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
}
