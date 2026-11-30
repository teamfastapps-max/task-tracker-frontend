import { baseApi } from './baseApi';
import {
  CategoryResponse,
  CategoryCreate,
  CategoryUpdate,
  PaginatedResponse,
  MessageResponse,
} from '@/types';

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listCategories: builder.query<PaginatedResponse<CategoryResponse>, { page?: number; page_size?: number } | void>({
      query: (params) => ({
        url: '/api/v1/categories',
        params: params || {},
      }),
      providesTags: ['Categories'],
    }),

    createCategory: builder.mutation<CategoryResponse, CategoryCreate>({
      query: (body) => ({
        url: '/api/v1/categories',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Categories'],
    }),

    getCategory: builder.query<CategoryResponse, string>({
      query: (categoryId) => `/api/v1/categories/${categoryId}`,
      providesTags: ['Categories'],
    }),

    updateCategory: builder.mutation<CategoryResponse, { categoryId: string; body: CategoryUpdate }>({
      query: ({ categoryId, body }) => ({
        url: `/api/v1/categories/${categoryId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Categories', 'Tasks'],
    }),

    deleteCategory: builder.mutation<MessageResponse, string>({
      query: (categoryId) => ({
        url: `/api/v1/categories/${categoryId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories', 'Tasks'],
    }),
  }),
});

export const {
  useListCategoriesQuery,
  useCreateCategoryMutation,
  useGetCategoryQuery,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
