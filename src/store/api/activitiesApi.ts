import { baseApi } from './baseApi';
import { ActivityResponse, PaginatedResponse } from '@/types';

export const activitiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTaskActivities: builder.query<
      PaginatedResponse<ActivityResponse>,
      { taskId: string; page?: number; page_size?: number }
    >({
      query: ({ taskId, page = 1, page_size = 20 }) => ({
        url: `/api/v1/activities/task/${taskId}`,
        params: { page, page_size },
      }),
      providesTags: ['Activities'],
    }),
  }),
});

export const { useGetTaskActivitiesQuery } = activitiesApi;
