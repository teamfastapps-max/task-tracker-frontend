import { baseApi } from './baseApi';
import { UserLocationResponse } from './locationsApi';

export interface ClockInRequest {
  location_id?: string;
}

export interface ClockOutRequest {
  remarks?: string;
}

export interface WorkSessionResponse {
  id: string;
  user_id: string;
  location_id: string | null;
  clock_in_at: string;
  is_paused: boolean;
  paused_at: string | null;
  resumed_at: string | null;
  total_pause_seconds: number;
  clock_out_at: string | null;
  duration_seconds: number | null;
  remarks: string | null;
  created_at: string;
}

export interface AttendanceStatusResponse {
  active_session: WorkSessionResponse | null;
  today_completed_seconds: number;
  recent_sessions: WorkSessionResponse[];
}

export interface AdminUserActivitySummary {
  user_id: string;
  last_login_at: string | null;
  last_logout_at: string | null;
  today_completed_seconds: number;
  total_completed_seconds: number;
  active_session: WorkSessionResponse | null;
}

export interface AdminUserActivityDetailResponse {
  user_id: string;
  last_login_at: string | null;
  last_logout_at: string | null;
  today_completed_seconds: number;
  total_completed_seconds: number;
  active_session: WorkSessionResponse | null;
  work_sessions: WorkSessionResponse[];
  location_logs: UserLocationResponse[];
}

export interface MonthlyWorkItem {
  month: number;
  month_name: string;
  short_name: string;
  working_seconds: number;
  pause_seconds: number;
  working_hours: number;
  pause_hours: number;
  sessions_count: number;
}

export interface AdminMonthlyHoursResponse {
  year: number;
  user_id: string | null;
  total_working_seconds: number;
  total_pause_seconds: number;
  total_sessions: number;
  months: MonthlyWorkItem[];
}

export const attendanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAttendanceStatus: builder.query<AttendanceStatusResponse, void>({
      query: () => '/api/v1/attendance/status',
      providesTags: ['Attendance'],
    }),

    clockIn: builder.mutation<WorkSessionResponse, ClockInRequest>({
      query: (body) => ({
        url: '/api/v1/attendance/clock-in',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),

    pauseWork: builder.mutation<WorkSessionResponse, void>({
      query: () => ({
        url: '/api/v1/attendance/pause',
        method: 'POST',
      }),
      invalidatesTags: ['Attendance'],
    }),

    resumeWork: builder.mutation<WorkSessionResponse, void>({
      query: () => ({
        url: '/api/v1/attendance/resume',
        method: 'POST',
      }),
      invalidatesTags: ['Attendance'],
    }),

    clockOut: builder.mutation<WorkSessionResponse, ClockOutRequest>({
      query: (body) => ({
        url: '/api/v1/attendance/clock-out',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attendance'],
    }),

    getAttendanceHistory: builder.query<WorkSessionResponse[], void>({
      query: () => '/api/v1/attendance/history',
      providesTags: ['Attendance'],
    }),

    getAdminUsersActivitySummary: builder.query<AdminUserActivitySummary[], void>({
      query: () => '/api/v1/attendance/admin/users-summary',
      providesTags: ['Attendance'],
    }),

    getAdminUserActivityDetail: builder.query<AdminUserActivityDetailResponse, string>({
      query: (userId) => `/api/v1/attendance/admin/users/${userId}`,
      providesTags: ['Attendance'],
    }),

    getAdminMonthlyHours: builder.query<
      AdminMonthlyHoursResponse,
      { year: number; user_id?: string; tz_offset_minutes?: number }
    >({
      query: ({ year, user_id, tz_offset_minutes = 0 }) => ({
        url: '/api/v1/attendance/admin/monthly-hours',
        params: {
          year,
          ...(user_id ? { user_id } : {}),
          tz_offset_minutes,
        },
      }),
      providesTags: ['Attendance'],
    }),
  }),
});

export const {
  useGetAttendanceStatusQuery,
  useClockInMutation,
  usePauseWorkMutation,
  useResumeWorkMutation,
  useClockOutMutation,
  useGetAttendanceHistoryQuery,
  useGetAdminUsersActivitySummaryQuery,
  useGetAdminUserActivityDetailQuery,
  useGetAdminMonthlyHoursQuery,
} = attendanceApi;
