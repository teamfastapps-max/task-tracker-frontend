import { baseApi } from './baseApi';

export interface LoginLocationRequest {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface LogoutLocationRequest {
  location_id?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
}

export interface UserLocationResponse {
  id: string;
  user_id: string;
  login_latitude: number | null;
  login_longitude: number | null;
  login_address: string | null;
  login_at: string | null;
  logout_latitude: number | null;
  logout_longitude: number | null;
  logout_address: string | null;
  logout_at: string | null;
  created_at: string;
}

export const locationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    recordLoginLocation: builder.mutation<UserLocationResponse, LoginLocationRequest>({
      query: (body) => ({
        url: '/api/v1/locations/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),

    recordLogoutLocation: builder.mutation<UserLocationResponse, LogoutLocationRequest>({
      query: (body) => ({
        url: '/api/v1/locations/logout',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),

    getMyLocationHistory: builder.query<UserLocationResponse[], void>({
      query: () => '/api/v1/locations/my-history',
    }),
  }),
});

export const {
  useRecordLoginLocationMutation,
  useRecordLogoutLocationMutation,
  useGetMyLocationHistoryQuery,
} = locationsApi;
