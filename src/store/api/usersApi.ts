import { baseApi } from './baseApi';
import {
  UserResponse,
  UserProfileUpdate,
  ChangePasswordRequest,
  PaginatedResponse,
  UserCreate,
  UserUpdate,
  MessageResponse,
} from '@/types';
import { updateCurrentUser } from '../slices/authSlice';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query<UserResponse, void>({
      query: () => '/api/v1/users/me',
      providesTags: ['Users'],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateCurrentUser(data));
        } catch {}
      },
    }),

    updateMyProfile: builder.mutation<UserResponse, UserProfileUpdate>({
      query: (body) => ({
        url: '/api/v1/users/me',
        method: 'PATCH',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateCurrentUser(data));
        } catch {}
      },
      invalidatesTags: ['Users'],
    }),

    changePassword: builder.mutation<MessageResponse, ChangePasswordRequest>({
      query: (body) => ({
        url: '/api/v1/users/me/change-password',
        method: 'POST',
        body,
      }),
    }),

    listUsers: builder.query<
      PaginatedResponse<UserResponse>,
      { page?: number; page_size?: number; is_active?: boolean }
    >({
      query: (params) => ({
        url: '/api/v1/users',
        params,
      }),
      providesTags: ['Users'],
    }),

    createUser: builder.mutation<UserResponse, UserCreate>({
      query: (body) => ({
        url: '/api/v1/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Users', 'Dashboard'],
    }),

    getUserById: builder.query<UserResponse, string>({
      query: (userId) => `/api/v1/users/${userId}`,
      providesTags: ['Users'],
    }),

    updateUser: builder.mutation<UserResponse, { userId: string; body: UserUpdate }>({
      query: ({ userId, body }) => ({
        url: `/api/v1/users/${userId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Users', 'Dashboard'],
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useChangePasswordMutation,
  useListUsersQuery,
  useCreateUserMutation,
  useGetUserByIdQuery,
  useUpdateUserMutation,
} = usersApi;
