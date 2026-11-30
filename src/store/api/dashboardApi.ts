import { baseApi } from './baseApi';
import {
  PersonalDashboardResponse,
  TeamDashboardResponse,
  AdminDashboardResponse,
} from '@/types';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPersonalDashboard: builder.query<PersonalDashboardResponse, void>({
      query: () => '/api/v1/dashboard/personal',
      providesTags: ['Dashboard'],
    }),

    getTeamDashboard: builder.query<TeamDashboardResponse, string>({
      query: (teamId) => `/api/v1/dashboard/team/${teamId}`,
      providesTags: ['Dashboard'],
    }),

    getAdminDashboard: builder.query<AdminDashboardResponse, void>({
      query: () => '/api/v1/dashboard/admin',
      providesTags: ['Dashboard'],
    }),
  }),
});

export const {
  useGetPersonalDashboardQuery,
  useGetTeamDashboardQuery,
  useGetAdminDashboardQuery,
} = dashboardApi;
