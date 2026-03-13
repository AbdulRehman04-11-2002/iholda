export type ApiEnvelope<TData> = {
  code: number;
  status: boolean;
  msg: string;
  data: TData;
};

export type ApiValidationError<TData = unknown> = {
  statusCode: number;
  message: string;
  data: TData | null;
};

export type ApiPagination = {
  totalItems: number;
  perPage: number;
  currentPage: number;
  totalPages: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
};

export type ApiPaginated<TItem> = {
  data: TItem[];
  pagination: ApiPagination;
};
