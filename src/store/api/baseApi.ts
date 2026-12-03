import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { RootState } from '../index';
import { updateTokens, logout } from '../slices/authSlice';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootState;
    const token = state.auth.accessToken || (typeof window !== 'undefined' ? localStorage.getItem('tasktracker_access_token') : null);

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Attempt token refresh
    const state = api.getState() as RootState;
    const refreshToken = state.auth.refreshToken || (typeof window !== 'undefined' ? localStorage.getItem('tasktracker_refresh_token') : null);

    if (refreshToken) {
      const refreshResult = await rawBaseQuery(
        {
          url: '/api/v1/auth/refresh',
          method: 'POST',
          body: { refresh_token: refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const data = refreshResult.data as { access_token: string; refresh_token: string };
        api.dispatch(updateTokens({ access_token: data.access_token, refresh_token: data.refresh_token }));
        // Retry original request with new token
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'Users',
    'Teams',
    'Categories',
    'Tasks',
    'Comments',
    'Attachments',
    'Activities',
    'Notifications',
    'Dashboard',
    'Health',
    'Attendance',
  ],
  endpoints: () => ({}),
});
