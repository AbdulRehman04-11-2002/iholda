import type { ApiEnvelope, ApiPagination } from './ApiTypes';

export type Category = {
  _id: string;
  name: string;
  parent: string | null;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
};

export type CategoryListData = {
  categories: Category[];
  pagination: ApiPagination;
};

export type CategoryListResponse = ApiEnvelope<CategoryListData>;
