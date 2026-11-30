import { baseApi } from './baseApi';
import {
  TaskResponse,
  TaskCreate,
  TaskUpdate,
  TaskFilterParams,
  PaginatedResponse,
  MessageResponse,
  TaskStatus,
} from '@/types';

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTasks: builder.query<PaginatedResponse<TaskResponse>, TaskFilterParams | void>({
      query: (params) => ({
        url: '/api/v1/tasks',
        params: params || {},
      }),
      providesTags: ['Tasks'],
    }),

    createTask: builder.mutation<TaskResponse, TaskCreate>({
      query: (body) => ({
        url: '/api/v1/tasks',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tasks', 'Dashboard', 'Activities', 'Notifications'],
    }),

    getMyTasks: builder.query<
      PaginatedResponse<TaskResponse>,
      { page?: number; page_size?: number; status?: TaskStatus } | void
    >({
      query: (params) => ({
        url: '/api/v1/tasks/my-tasks',
        params: params || {},
      }),
      providesTags: ['Tasks'],
    }),

    getTask: builder.query<TaskResponse, string>({
      query: (taskId) => `/api/v1/tasks/${taskId}`,
      providesTags: ['Tasks'],
    }),

    updateTask: builder.mutation<TaskResponse, { taskId: string; body: TaskUpdate }>({
      query: ({ taskId, body }) => ({
        url: `/api/v1/tasks/${taskId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Tasks', 'Dashboard', 'Activities', 'Notifications'],
    }),

    deleteTask: builder.mutation<MessageResponse, string>({
      query: (taskId) => ({
        url: `/api/v1/tasks/${taskId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tasks', 'Dashboard', 'Activities', 'Notifications'],
    }),
  }),
});

export const {
  useListTasksQuery,
  useCreateTaskMutation,
  useGetMyTasksQuery,
  useGetTaskQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = tasksApi;
