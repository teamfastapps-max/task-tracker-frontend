import { baseApi } from './baseApi';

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
  }),
});

export const {
  useGetAttendanceStatusQuery,
  useClockInMutation,
  usePauseWorkMutation,
  useResumeWorkMutation,
  useClockOutMutation,
  useGetAttendanceHistoryQuery,
} = attendanceApi;
