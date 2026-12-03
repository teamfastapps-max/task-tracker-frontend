import { baseApi } from './baseApi';
import {
  TeamResponse,
  TeamCreate,
  TeamUpdate,
  TeamMemberAdd,
  TeamMemberResponse,
  PaginatedResponse,
  MessageResponse,
} from '@/types';

export const teamsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTeams: builder.query<PaginatedResponse<TeamResponse>, { page?: number; page_size?: number } | void>({
      query: (params) => ({
        url: '/api/v1/teams',
        params: params || {},
      }),
      providesTags: ['Teams'],
    }),

    createTeam: builder.mutation<TeamResponse, TeamCreate>({
      query: (body) => ({
        url: '/api/v1/teams',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Teams', 'Dashboard'],
    }),

    getTeam: builder.query<TeamResponse, string>({
      query: (teamId) => `/api/v1/teams/${teamId}`,
      providesTags: ['Teams'],
    }),

    updateTeam: builder.mutation<TeamResponse, { teamId: string; body: TeamUpdate }>({
      query: ({ teamId, body }) => ({
        url: `/api/v1/teams/${teamId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Teams'],
    }),

    deleteTeam: builder.mutation<MessageResponse, string>({
      query: (teamId) => ({
        url: `/api/v1/teams/${teamId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teams', 'Dashboard'],
    }),

    addTeamMember: builder.mutation<TeamMemberResponse, { teamId: string; body: TeamMemberAdd }>({
      query: ({ teamId, body }) => ({
        url: `/api/v1/teams/${teamId}/members`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Teams'],
    }),

    removeTeamMember: builder.mutation<MessageResponse, { teamId: string; userId: string }>({
      query: ({ teamId, userId }) => ({
        url: `/api/v1/teams/${teamId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teams'],
    }),
  }),
});

export const {
  useListTeamsQuery,
  useCreateTeamMutation,
  useGetTeamQuery,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useAddTeamMemberMutation,
  useRemoveTeamMemberMutation,
} = teamsApi;
