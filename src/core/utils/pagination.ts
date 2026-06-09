export interface OffsetPaginationParams {
  page: number;
  limit: number;
}

export interface OffsetPaginationSlice extends OffsetPaginationParams {
  skip: number;
  take: number;
}

export interface OffsetPaginationMeta extends OffsetPaginationParams {
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function getOffsetPagination(params: OffsetPaginationParams): OffsetPaginationSlice {
  const { page, limit } = params;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function createOffsetPaginationMeta(params: OffsetPaginationParams & { total: number }): OffsetPaginationMeta {
  const { page, limit, total } = params;
  const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
