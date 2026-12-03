import { baseApi } from './baseApi';
import { RegisterRequest, LoginRequest, RefreshTokenRequest, TokenResponse, MessageResponse } from '@/types';
import { setCredentials, logout } from '../slices/authSlice';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<TokenResponse, RegisterRequest>({
      query: (body) => ({
        url: '/api/v1/auth/register',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({
            user: data.user,
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          }));
        } catch {}
      },
      invalidatesTags: ['Auth', 'Users', 'Attendance'],
    }),

    login: builder.mutation<TokenResponse, LoginRequest>({
      query: (body) => ({
        url: '/api/v1/auth/login',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({
            user: data.user,
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          }));
        } catch {}
      },
      invalidatesTags: ['Auth', 'Users', 'Attendance'],
    }),

    refreshToken: builder.mutation<TokenResponse, RefreshTokenRequest>({
      query: (body) => ({
        url: '/api/v1/auth/refresh',
        method: 'POST',
        body,
      }),
    }),

    logoutUser: builder.mutation<MessageResponse, RefreshTokenRequest>({
      query: (body) => ({
        url: '/api/v1/auth/logout',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(logout());
        } catch {
          dispatch(logout());
        }
      },
      invalidatesTags: ['Auth', 'Users', 'Dashboard', 'Notifications', 'Tasks', 'Teams', 'Attendance'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useRefreshTokenMutation,
  useLogoutUserMutation,
} = authApi;
