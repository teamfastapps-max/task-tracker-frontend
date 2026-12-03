import { baseApi } from './baseApi';
import {
  CommentResponse,
  CommentCreate,
  CommentUpdate,
  PaginatedResponse,
  MessageResponse,
} from '@/types';

export const commentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTaskComments: builder.query<
      PaginatedResponse<CommentResponse>,
      { taskId: string; page?: number; page_size?: number }
    >({
      query: ({ taskId, page = 1, page_size = 50 }) => ({
        url: `/api/v1/comments/task/${taskId}`,
        params: { page, page_size },
      }),
      providesTags: ['Comments'],
    }),

    createComment: builder.mutation<CommentResponse, { taskId: string; body: CommentCreate }>({
      query: ({ taskId, body }) => ({
        url: `/api/v1/comments/task/${taskId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Comments', 'Activities', 'Notifications'],
    }),

    updateComment: builder.mutation<CommentResponse, { commentId: string; body: CommentUpdate }>({
      query: ({ commentId, body }) => ({
        url: `/api/v1/comments/${commentId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Comments'],
    }),

    deleteComment: builder.mutation<MessageResponse, string>({
      query: (commentId) => ({
        url: `/api/v1/comments/${commentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Comments'],
    }),
  }),
});

export const {
  useListTaskCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = commentsApi;
