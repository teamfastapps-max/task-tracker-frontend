'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useGetUserByIdQuery } from '@/store/api/usersApi';
import { useListTasksQuery } from '@/store/api/tasksApi';
import { useGetAdminUserActivityDetailQuery } from '@/store/api/attendanceApi';
import { useAppSelector } from '@/store/hooks';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import { MonthlyWorkingHoursChart } from '@/components/admin/MonthlyWorkingHoursChart';
import { formatDate, formatDateTime, getInitials } from '@/lib/utils';
import {
  Mail,
  Edit2,
  LogIn,
  LogOut,
  Clock,
  Timer,
  MapPin,
} from 'lucide-react';

function formatHrsMin(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  return `${hrs}Hrs ${mins}Min`;
}

function formatStopwatch(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = String(Math.floor(safe / 3600)).padStart(2, '0');
  const mins = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export default function UserDetailsPage() {
  const params = useParams();
  const userId = params.id as string;
  const { user: currentUser } = useAppSelector((state) => state.auth);
  const isAdmin = currentUser?.role === 'admin';

  const [activityTab, setActivityTab] = useState<'work' | 'logins'>('work');

  const { data: user, isLoading: isUserLoading } = useGetUserByIdQuery(userId, { skip: !userId });
  const { data: tasksData, isLoading: isTasksLoading } = useListTasksQuery(
    { assigned_to_id: userId, page: 1, page_size: 10 },
    { skip: !userId }
  );
  const { data: activityDetail, isLoading: isActivityLoading } = useGetAdminUserActivityDetailQuery(
    userId,
    { skip: !userId || !isAdmin, refetchOnMountOrArgChange: true }
  );

  const assignedTasks = tasksData?.items || [];
  const workSessions = activityDetail?.work_sessions || [];
  const locationLogs = activityDetail?.location_logs || [];

  if (isUserLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/users" title="User Details" />
          <div className="max-w-4xl mx-auto p-6 space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!user) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/users" title="User Not Found" />
          <div className="max-w-md mx-auto p-12 text-center text-xs text-[#A6B1D0]">
            User record not found.
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          showBack
          backHref="/users"
          title="User Profile"
          rightAction={
            isAdmin && (
              <Link
                href={`/users/${userId}/edit`}
                className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-white flex items-center space-x-1.5 transition-all"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </Link>
            )
          }
        />

        <div className="max-w-4xl mx-auto px-3.5 sm:px-4 md:px-8 py-6 space-y-6">
          {/* Hero Profile Card */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-2xl text-white shadow-xl shrink-0 border-2 border-[#252F55]">
              {getInitials(user.first_name, user.last_name)}
            </div>

            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {user.first_name} {user.last_name}
                </h1>
                <Badge variant="role" role={user.role} />
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    user.is_active ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[#F43F5E]/20 text-[#F43F5E]'
                  }`}
                >
                  {user.is_active ? 'Active' : 'Deactivated'}
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start space-x-2 text-xs text-[#A6B1D0]">
                <Mail className="w-3.5 h-3.5" />
                <span>{user.email}</span>
              </div>

              <p className="text-[11px] text-[#64748B] pt-1">
                Member since {formatDate(user.created_at)}
              </p>
            </div>
          </div>

          {/* ── Admin Only: Login, Logout & Working Time Overview ──────────── */}
          {isAdmin && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-[#141B35] border border-[#252F55] rounded-2xl p-4 space-y-1.5 shadow-md">
                  <div className="flex items-center justify-between text-xs text-[#A6B1D0]">
                    <span className="font-semibold">Last Login</span>
                    <LogIn className="w-4 h-4 text-[#10B981]" />
                  </div>
                  {isActivityLoading ? (
                    <Skeleton className="h-5 w-28" />
                  ) : (
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {activityDetail?.last_login_at
                        ? formatDateTime(activityDetail.last_login_at)
                        : 'No login yet'}
                    </p>
                  )}
                </div>

                <div className="bg-[#141B35] border border-[#252F55] rounded-2xl p-4 space-y-1.5 shadow-md">
                  <div className="flex items-center justify-between text-xs text-[#A6B1D0]">
                    <span className="font-semibold">Last Logout</span>
                    <LogOut className="w-4 h-4 text-[#F43F5E]" />
                  </div>
                  {isActivityLoading ? (
                    <Skeleton className="h-5 w-28" />
                  ) : (
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {activityDetail?.last_logout_at
                        ? formatDateTime(activityDetail.last_logout_at)
                        : 'No logout yet'}
                    </p>
                  )}
                </div>

                <div className="bg-[#141B35] border border-[#252F55] rounded-2xl p-4 space-y-1.5 shadow-md">
                  <div className="flex items-center justify-between text-xs text-[#A6B1D0]">
                    <span className="font-semibold">Today&apos;s Work</span>
                    <Timer className="w-4 h-4 text-[#38BDF8]" />
                  </div>
                  {isActivityLoading ? (
                    <Skeleton className="h-5 w-20" />
                  ) : (
                    <p className="text-sm sm:text-base font-extrabold text-white">
                      {formatHrsMin(activityDetail?.today_completed_seconds || 0)}
                    </p>
                  )}
                </div>

                <div className="bg-[#141B35] border border-[#252F55] rounded-2xl p-4 space-y-1.5 shadow-md">
                  <div className="flex items-center justify-between text-xs text-[#A6B1D0]">
                    <span className="font-semibold">Total Working Time</span>
                    <Clock className="w-4 h-4 text-[#9B7BFF]" />
                  </div>
                  {isActivityLoading ? (
                    <Skeleton className="h-5 w-24" />
                  ) : (
                    <p className="text-sm sm:text-base font-extrabold text-[#9B7BFF]">
                      {formatHrsMin(activityDetail?.total_completed_seconds || 0)}
                    </p>
                  )}
                </div>
              </div>

              {/* Per-Month Working Hours Bar Graph */}
              <MonthlyWorkingHoursChart
                fixedUserId={userId}
                employeeName={`${user.first_name} ${user.last_name}`}
              />

              {/* Detailed Work Sessions & Login/Logout Logs */}
              <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#252F55] pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      Attendance &amp; Session Activity
                    </h3>
                    <p className="text-xs text-[#A6B1D0]">
                      Track start/end work sessions, pause time, and login/logout timestamps
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActivityTab('work')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        activityTab === 'work'
                          ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                          : 'bg-[#0D1228] text-[#A6B1D0] hover:text-white border border-[#252F55]'
                      }`}
                    >
                      Work Sessions ({workSessions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivityTab('logins')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        activityTab === 'logins'
                          ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                          : 'bg-[#0D1228] text-[#A6B1D0] hover:text-white border border-[#252F55]'
                      }`}
                    >
                      Login / Logout ({locationLogs.length})
                    </button>
                  </div>
                </div>

                {isActivityLoading ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))}
                  </div>
                ) : activityTab === 'work' ? (
                  workSessions.length === 0 ? (
                    <p className="text-center py-6 text-xs text-[#64748B]">
                      No work sessions recorded for {user.first_name} yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 no-scrollbar">
                      {workSessions.map((ws) => (
                        <div
                          key={ws.id}
                          className="p-3.5 rounded-2xl bg-[#0D1228] border border-[#252F55] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-semibold">
                              Start: {formatDateTime(ws.clock_in_at)}
                            </span>
                            {ws.clock_out_at ? (
                              <span className="px-2.5 py-1 rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] font-semibold">
                                End: {formatDateTime(ws.clock_out_at)}
                              </span>
                            ) : ws.is_paused ? (
                              <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B] font-semibold">
                                Paused
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#38BDF8] font-semibold">
                                Working Now
                              </span>
                            )}
                            {ws.total_pause_seconds > 0 && (
                              <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-[#F59E0B] font-semibold">
                                Pause: {formatStopwatch(ws.total_pause_seconds)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                            {ws.remarks && (
                              <span className="text-[#A6B1D0] truncate max-w-[200px]" title={ws.remarks}>
                                &ldquo;{ws.remarks}&rdquo;
                              </span>
                            )}
                            <span className="px-2.5 py-1 rounded-lg bg-[#5528F5]/20 border border-[#5528F5]/30 text-[#C8BFFF] font-bold shrink-0">
                              {ws.duration_seconds != null
                                ? formatHrsMin(ws.duration_seconds)
                                : 'Active'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : locationLogs.length === 0 ? (
                  <p className="text-center py-6 text-xs text-[#64748B]">
                    No login/logout logs recorded for {user.first_name} yet.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 no-scrollbar">
                    {locationLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-2xl bg-[#0D1228] border border-[#252F55] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-semibold">
                            Login: {log.login_at ? formatDateTime(log.login_at) : 'N/A'}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg font-semibold border ${
                              log.logout_at
                                ? 'bg-[#F43F5E]/15 border-[#F43F5E]/30 text-[#F43F5E]'
                                : 'bg-[#64748B]/15 border-[#64748B]/30 text-[#94A3B8]'
                            }`}
                          >
                            Logout: {log.logout_at ? formatDateTime(log.logout_at) : 'Not logged out'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A6B1D0]">
                          {log.login_latitude != null && log.login_longitude != null && (
                            <a
                              href={`https://www.google.com/maps?q=${log.login_latitude},${log.login_longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#141B35] border border-[#252F55] hover:border-[#7547FF] text-[#9B7BFF] transition-colors"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>In GPS</span>
                            </a>
                          )}
                          {log.logout_latitude != null && log.logout_longitude != null && (
                            <a
                              href={`https://www.google.com/maps?q=${log.logout_latitude},${log.logout_longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#141B35] border border-[#252F55] hover:border-[#7547FF] text-[#F43F5E] transition-colors"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>Out GPS</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Assigned Tasks */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252F55] pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Assigned Tasks</h3>
                <p className="text-xs text-[#A6B1D0]">Tasks currently assigned to {user.first_name}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0D1228] text-xs font-bold text-white border border-[#252F55]">
                {assignedTasks.length}
              </span>
            </div>

            {isTasksLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : assignedTasks.length === 0 ? (
              <p className="text-center py-6 text-xs text-[#64748B]">No tasks currently assigned.</p>
            ) : (
              <div className="space-y-3">
                {assignedTasks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/tasks/${t.id}`}
                    className="block p-4 rounded-2xl bg-[#0D1228] border border-[#252F55] hover:border-[#7547FF]/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <h4 className="text-xs font-bold text-white truncate">{t.title}</h4>
                      <Badge variant="status" status={t.status} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#A6B1D0]">
                      <Badge variant="priority" priority={t.priority} />
                      <span>Due: {formatDate(t.due_date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
