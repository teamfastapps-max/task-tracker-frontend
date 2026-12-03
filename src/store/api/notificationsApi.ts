import { baseApi } from './baseApi';
import {
  NotificationResponse,
  UnreadCountResponse,
  PaginatedResponse,
  MessageResponse,
} from '@/types';

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listNotifications: builder.query<
      PaginatedResponse<NotificationResponse>,
      { page?: number; page_size?: number; is_read?: boolean } | void
    >({
      query: (params) => ({
        url: '/api/v1/notifications',
        params: params || {},
      }),
      providesTags: ['Notifications'],
    }),

    getUnreadCount: builder.query<UnreadCountResponse, void>({
      query: () => '/api/v1/notifications/unread-count',
      providesTags: ['Notifications'],
    }),

    markAsRead: builder.mutation<MessageResponse, string>({
      query: (notificationId) => ({
        url: `/api/v1/notifications/${notificationId}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    markAllAsRead: builder.mutation<MessageResponse, void>({
      query: () => ({
        url: '/api/v1/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useListNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationsApi;
