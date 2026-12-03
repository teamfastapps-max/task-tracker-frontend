'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Flag,
  LayoutDashboard,
  Loader2,
  MapPin,
  Pause,
  Play,
  Timer,
} from 'lucide-react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Skeleton } from '@/components/common/Skeleton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import {
  useClockInMutation,
  useClockOutMutation,
  useGetAttendanceStatusQuery,
  usePauseWorkMutation,
  useResumeWorkMutation,
  WorkSessionResponse,
} from '@/store/api/attendanceApi';
import { getInitials } from '@/lib/utils';

// ── Formatting helpers ───────────────────────────────────────────────────────

function formatDigitalClock(date: Date) {
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const [hm, period] = timeStr.split(' ');
  return { hm, seconds, period: period || '' };
}

function formatLongDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatShortTime(isoOrDate: string | Date) {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatBadgeDateTime(isoOrDate: string | Date) {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const time = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const datePart = d
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    })
    .replace(/ /g, '-');
  return `${time} | ${datePart}`;
}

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

export default function AttendanceClockPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const { data: statusData, isLoading } = useGetAttendanceStatusQuery();
  const [clockIn, { isLoading: isClockingIn }] = useClockInMutation();
  const [pauseWork, { isLoading: isPausing }] = usePauseWorkMutation();
  const [resumeWork, { isLoading: isResuming }] = useResumeWorkMutation();
  const [clockOut, { isLoading: isClockingOut }] = useClockOutMutation();

  // Live clock tick (1s)
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // End-work popup state (freezes timer visually at click moment)
  const [endModalOpen, setEndModalOpen] = useState(false);
  const [frozenEndTime, setFrozenEndTime] = useState<Date | null>(null);
  const [remarks, setRemarks] = useState('');
  const [lastCompletedSummary, setLastCompletedSummary] =
    useState<WorkSessionResponse | null>(null);
  const [showHistory, setShowHistory] = useState(true);

  const activeSession = statusData?.active_session || null;
  const isPaused = !!activeSession?.is_paused;
  const todayCompletedSeconds = statusData?.today_completed_seconds || 0;
  const recentSessions = statusData?.recent_sessions || [];

  // Active working seconds: (reference - start - total_pause), frozen when paused
  const activeElapsedSeconds = useMemo(() => {
    if (!activeSession) return 0;
    const startMs = new Date(activeSession.clock_in_at).getTime();
    const priorPause = activeSession.total_pause_seconds || 0;

    if (activeSession.is_paused && activeSession.paused_at) {
      const pausedAtMs = new Date(activeSession.paused_at).getTime();
      return Math.max(0, Math.floor((pausedAtMs - startMs) / 1000) - priorPause);
    }

    const referenceEnd = frozenEndTime ? frozenEndTime.getTime() : now.getTime();
    return Math.max(0, Math.floor((referenceEnd - startMs) / 1000) - priorPause);
  }, [activeSession, frozenEndTime, now]);

  // Total pause seconds including any currently active pause
  const activePauseSeconds = useMemo(() => {
    if (!activeSession) return 0;
    const priorPause = activeSession.total_pause_seconds || 0;
    if (activeSession.is_paused && activeSession.paused_at) {
      const referenceEnd = frozenEndTime ? frozenEndTime.getTime() : now.getTime();
      const pausedAtMs = new Date(activeSession.paused_at).getTime();
      return priorPause + Math.max(0, Math.floor((referenceEnd - pausedAtMs) / 1000));
    }
    return priorPause;
  }, [activeSession, frozenEndTime, now]);

  const totalTodaySeconds = todayCompletedSeconds + activeElapsedSeconds;
  const digital = formatDigitalClock(now);

  // ── 1. Start Work ──────────────────────────────────────────────────────────
  const handleStartWork = async () => {
    try {
      const locationId =
        typeof window !== 'undefined'
          ? localStorage.getItem('tasktracker_location_id') || undefined
          : undefined;

      await clockIn({ location_id: locationId }).unwrap();
      setLastCompletedSummary(null);
      dispatch(showToast({ message: 'Work timer started! Have a productive shift.', type: 'success' }));
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Could not start work timer.';
      dispatch(showToast({ message: String(msg), type: 'error' }));
    }
  };

  // ── 2. Pause Work ──────────────────────────────────────────────────────────
  const handlePauseWork = async () => {
    try {
      await pauseWork().unwrap();
      dispatch(showToast({ message: 'Work timer paused.', type: 'info' }));
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Could not pause work timer.';
      dispatch(showToast({ message: String(msg), type: 'error' }));
    }
  };

  // ── 3. Resume Work ─────────────────────────────────────────────────────────
  const handleResumeWork = async () => {
    try {
      await resumeWork().unwrap();
      dispatch(showToast({ message: 'Work timer resumed!', type: 'success' }));
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Could not resume work timer.';
      dispatch(showToast({ message: String(msg), type: 'error' }));
    }
  };

  // ── 4. End Work Popup & Save ───────────────────────────────────────────────
  const handleOpenEndModal = () => {
    setFrozenEndTime(new Date());
    setRemarks('');
    setEndModalOpen(true);
  };

  const handleCancelEndModal = () => {
    setEndModalOpen(false);
    setFrozenEndTime(null);
    setRemarks('');
  };

  const handleConfirmEndWork = async () => {
    try {
      const completed = await clockOut({ remarks: remarks.trim() || undefined }).unwrap();
      setEndModalOpen(false);
      setFrozenEndTime(null);
      setRemarks('');
      setLastCompletedSummary(completed);
      dispatch(
        showToast({
          message: `Work ended! Total working time: ${formatHrsMin(completed.duration_seconds || 0)}`,
          type: 'success',
        })
      );
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to save work end time.';
      dispatch(showToast({ message: String(msg), type: 'error' }));
    }
  };

  const isBusy = isClockingIn || isPausing || isResuming || isClockingOut;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title="Attendance"
          rightAction={
            <Link
              href="/dashboard"
              className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-[#A6B1D0] hover:text-white flex items-center space-x-1.5 transition-all"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#9B7BFF]" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          }
        />

        <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* ── Top User Summary Card ──────────────────────────────────────── */}
          <div className="bg-gradient-to-r from-[#141B35] via-[#192343] to-[#141B35] border border-[#252F55] rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-44 h-44 bg-[#5528F5]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center space-x-4 relative z-10 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-extrabold text-lg text-white shrink-0 shadow-[0_0_20px_rgba(85,40,245,0.4)] ring-2 ring-[#7547FF]/30">
                {getInitials(user?.first_name, user?.last_name)}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    {user?.first_name} {user?.last_name}
                  </h2>
                  <Badge variant="role" role={user?.role} />
                </div>
                <p className="text-xs text-[#A6B1D0] truncate">{user?.email}</p>
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-[#64748B]">Start Time:</span>
                  <span
                    className={`font-bold ${
                      activeSession ? 'text-[#10B981]' : 'text-[#A6B1D0]'
                    }`}
                  >
                    {activeSession ? formatShortTime(activeSession.clock_in_at) : '-- : --'}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex sm:flex-col items-center sm:items-end justify-between gap-2">
              {activeSession ? (
                isPaused ? (
                  <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-bold">
                    <Pause className="w-3 h-3" />
                    <span>Paused</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                    <span>Working Now</span>
                  </span>
                )
              ) : (
                <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#5528F5]/15 border border-[#5528F5]/30 text-[#C8BFFF] text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-[#9B7BFF]" />
                  <span>Location Verified</span>
                </span>
              )}

              <span className="text-[11px] text-[#A6B1D0]">
                Today Total:{' '}
                <strong className="text-white">{formatHrsMin(totalTodaySeconds)}</strong>
              </span>
            </div>
          </div>

          {/* ── Main Work Clock Hero Card ──────────────────────────────────── */}
          <div className="bg-[#141B35]/90 border border-[#252F55] rounded-3xl p-8 sm:p-10 shadow-[0px_16px_48px_rgba(8,11,26,0.9)] flex flex-col items-center text-center relative overflow-hidden">
            {/* Ambient Glow */}
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-[110px] pointer-events-none transition-colors duration-500 ${
                activeSession
                  ? isPaused
                    ? 'bg-[#3B82F6]/20'
                    : 'bg-[#F59E0B]/15'
                  : 'bg-[#5528F5]/20'
              }`}
            />

            {/* Big Digital Clock */}
            <div className="relative z-10 mb-2">
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl sm:text-6xl font-extrabold text-white tracking-tight font-mono">
                  {digital.hm}
                </span>
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-sm sm:text-base font-bold text-[#9B7BFF] font-mono">
                    :{digital.seconds}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#A6B1D0]">
                    {digital.period}
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#A6B1D0] mt-2 font-medium">
                {formatLongDate(now)}
              </p>
            </div>

            {/* Active Status Subtitle */}
            <p className="relative z-10 text-xs text-[#929DB5] mt-2 mb-8 flex items-center gap-1.5">
              {activeSession ? (
                <>
                  <Timer className={`w-3.5 h-3.5 ${isPaused ? 'text-[#38BDF8]' : 'text-[#F59E0B]'}`} />
                  <span>
                    {frozenEndTime
                      ? 'Timer paused — confirm to save your work log'
                      : isPaused
                      ? `Paused at ${formatShortTime(activeSession.paused_at || now)} • Tap Resume Work to continue`
                      : `Shift started at ${formatShortTime(activeSession.clock_in_at)}`}
                  </span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#9B7BFF]" />
                  <span>Tap Start Work below to begin your work timer</span>
                </>
              )}
            </p>

            {/* ── Center Circular Action Buttons ───────────────────────────── */}
            {isLoading ? (
              <Skeleton className="w-40 h-40 rounded-full" />
            ) : activeSession ? (
              <div className="relative z-10 flex items-center justify-center gap-5 sm:gap-8 flex-wrap">
                {/* Pause Work OR Resume Work Button */}
                {isPaused ? (
                  <button
                    type="button"
                    onClick={handleResumeWork}
                    disabled={isBusy}
                    className="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-white flex flex-col items-center justify-center gap-2 shadow-[0_0_45px_rgba(16,185,129,0.45)] ring-4 ring-[#10B981]/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-60"
                  >
                    {isResuming ? (
                      <Loader2 className="w-9 h-9 animate-spin" />
                    ) : (
                      <Play className="w-9 h-9 fill-white stroke-white ml-1" />
                    )}
                    <span className="text-sm sm:text-base font-extrabold tracking-tight">
                      Resume Work
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePauseWork}
                    disabled={isBusy}
                    className="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-[#5528F5] to-[#7547FF] hover:from-[#6538FF] hover:to-[#8758FF] text-white flex flex-col items-center justify-center gap-2 shadow-[0_0_45px_rgba(85,40,245,0.45)] ring-4 ring-[#7547FF]/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-60"
                  >
                    {isPausing ? (
                      <Loader2 className="w-9 h-9 animate-spin" />
                    ) : (
                      <Pause className="w-9 h-9 stroke-[2.2]" />
                    )}
                    <span className="text-sm sm:text-base font-extrabold tracking-tight">
                      Pause Work
                    </span>
                  </button>
                )}

                {/* End Work Button */}
                <button
                  type="button"
                  onClick={handleOpenEndModal}
                  disabled={isBusy}
                  className="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-[#080B1A] flex flex-col items-center justify-center gap-2 shadow-[0_0_45px_rgba(245,158,11,0.45)] ring-4 ring-[#F59E0B]/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-60"
                >
                  {isClockingOut ? (
                    <Loader2 className="w-9 h-9 animate-spin" />
                  ) : (
                    <Flag className="w-9 h-9 stroke-[2.2]" />
                  )}
                  <span className="text-sm sm:text-base font-extrabold tracking-tight">
                    End Work
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartWork}
                disabled={isBusy}
                className="relative z-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-white flex flex-col items-center justify-center gap-2 shadow-[0_0_45px_rgba(16,185,129,0.45)] ring-4 ring-[#10B981]/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-60"
              >
                {isClockingIn ? (
                  <Loader2 className="w-10 h-10 animate-spin" />
                ) : (
                  <Play className="w-10 h-10 fill-white stroke-white ml-1" />
                )}
                <div className="leading-tight">
                  <span className="block text-[11px] font-extrabold uppercase tracking-widest text-emerald-100">
                    START
                  </span>
                  <span className="block text-base font-extrabold tracking-tight">Work</span>
                </div>
              </button>
            )}

            {/* ── Live Stopwatch & Total Hours / Pause Readout ─────────────── */}
            <div className="relative z-10 mt-8 space-y-1.5">
              {activeSession ? (
                <>
                  <div
                    className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-wider ${
                      isPaused ? 'text-[#9B7BFF]' : 'text-white'
                    }`}
                  >
                    {formatStopwatch(activeElapsedSeconds)}
                  </div>
                  <p className="text-xs font-semibold text-[#A6B1D0]">
                    Working: <span className="text-[#10B981]">{formatHrsMin(activeElapsedSeconds)}</span>
                    {' · '}
                    Paused: <span className="text-[#F59E0B]">{formatStopwatch(activePauseSeconds)}</span>
                    {' · '}
                    Today Total: <span className="text-white">{formatHrsMin(totalTodaySeconds)}</span>
                  </p>
                </>
              ) : (
                <p className="text-sm font-bold text-white">
                  Total Hours Today:{' '}
                  <span className="text-[#10B981]">{formatHrsMin(todayCompletedSeconds)}</span>
                </p>
              )}
            </div>

            {/* Bottom-right History Toggle Icon Button */}
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              title="Toggle Work Logs"
              className="absolute bottom-5 right-5 z-10 w-11 h-11 rounded-2xl bg-[#0D1228] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF] flex items-center justify-center text-[#C8BFFF] shadow-lg transition-all"
            >
              <CalendarClock className="w-5 h-5" />
            </button>
          </div>

          {/* ── Last Saved Work Summary Banner ─────────────────────────────── */}
          {lastCompletedSummary && lastCompletedSummary.clock_out_at && (
            <div className="bg-[#141B35] border border-[#10B981]/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-start space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">
                    Work Session Saved Successfully
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-lg bg-[#10B981]/15 text-[#10B981] font-semibold border border-[#10B981]/30">
                      In: {formatBadgeDateTime(lastCompletedSummary.clock_in_at)}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#F43F5E]/15 text-[#F43F5E] font-semibold border border-[#F43F5E]/30">
                      Out: {formatBadgeDateTime(lastCompletedSummary.clock_out_at)}
                    </span>
                    {lastCompletedSummary.total_pause_seconds > 0 && (
                      <span className="px-2 py-0.5 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] font-semibold border border-[#F59E0B]/30">
                        Pause: {formatStopwatch(lastCompletedSummary.total_pause_seconds)}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-lg bg-[#5528F5]/20 text-[#C8BFFF] font-bold border border-[#5528F5]/30">
                      Work: {formatHrsMin(lastCompletedSummary.duration_seconds || 0)}
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href="/tasks"
                className="text-xs font-bold text-[#9B7BFF] hover:text-[#C8BFFF] shrink-0"
              >
                Go to Tasks &rarr;
              </Link>
            </div>
          )}

          {/* ── Recent Work Sessions History ───────────────────────────────── */}
          {showHistory && (
            <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Work Clock History</h3>
                  <p className="text-xs text-[#A6B1D0]">
                    Your recorded In Time, Out Time, Pause Time, and Net Work Duration
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#0D1228] border border-[#252F55] text-[11px] font-semibold text-[#A6B1D0]">
                  {recentSessions.length} Logs
                </span>
              </div>

              {isLoading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : recentSessions.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#64748B] border border-dashed border-[#252F55] rounded-2xl">
                  No work sessions logged yet. Click &quot;Start Work&quot; to begin your first shift.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="bg-[#0D1228] border border-[#252F55]/80 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-semibold">
                          In: {formatBadgeDateTime(session.clock_in_at)}
                        </span>
                        {session.clock_out_at ? (
                          <span className="px-2.5 py-1 rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] font-semibold">
                            Out: {formatBadgeDateTime(session.clock_out_at)}
                          </span>
                        ) : session.is_paused ? (
                          <span className="px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#38BDF8] font-semibold">
                            Paused
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B] font-semibold">
                            In Progress
                          </span>
                        )}
                        {session.total_pause_seconds > 0 && (
                          <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-[#F59E0B] font-semibold">
                            Pause: {formatStopwatch(session.total_pause_seconds)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                        {session.remarks && (
                          <span className="text-[#A6B1D0] truncate max-w-[220px]" title={session.remarks}>
                            &ldquo;{session.remarks}&rdquo;
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-lg bg-[#5528F5]/20 border border-[#5528F5]/30 text-[#C8BFFF] font-bold shrink-0">
                          {session.duration_seconds != null
                            ? formatHrsMin(session.duration_seconds)
                            : formatHrsMin(activeElapsedSeconds)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── End Work Summary & Confirmation Modal ────────────────────────── */}
        <Modal
          isOpen={endModalOpen}
          onClose={handleCancelEndModal}
          title="Do you want to end the work?"
          maxWidth="md"
        >
          {activeSession && frozenEndTime && (
            <div className="space-y-4">
              {/* In / Out Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40">
                  <span className="text-xs font-bold text-[#10B981]">In:</span>
                  <span className="text-xs font-bold text-white font-mono">
                    {formatBadgeDateTime(activeSession.clock_in_at)}
                  </span>
                </div>

                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/40">
                  <span className="text-xs font-bold text-[#F43F5E]">Out:</span>
                  <span className="text-xs font-bold text-white font-mono">
                    {formatBadgeDateTime(frozenEndTime)}
                  </span>
                </div>
              </div>

              {/* Pause Duration */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30">
                <span className="text-xs font-bold text-[#F59E0B]">Total Pause Time:</span>
                <span className="text-xs font-bold text-white font-mono">
                  {formatHrsMin(activePauseSeconds)} ({formatStopwatch(activePauseSeconds)})
                </span>
              </div>

              {/* Final Working Duration Highlight (End - Start - Pause) */}
              <div className="p-4 rounded-2xl bg-[#0D1228] border border-[#5528F5]/40 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#5528F5]/20 flex items-center justify-center text-[#9B7BFF]">
                    <Timer className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#A6B1D0] uppercase tracking-wider">
                      Total Working Time
                    </p>
                    <p className="text-base font-extrabold text-white">
                      {formatHrsMin(activeElapsedSeconds)}{' '}
                      <span className="text-xs font-mono text-[#9B7BFF]">
                        ({formatStopwatch(activeElapsedSeconds)})
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Remarks Field */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#A6B1D0]">
                  Remarks (Optional)
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Please enter your remarks..."
                  className="w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl p-3 placeholder-[#64748B] outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 resize-none transition-all"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end space-x-3 border-t border-[#252F55]/60">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={handleCancelEndModal}
                  disabled={isClockingOut}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="button"
                  onClick={handleConfirmEndWork}
                  isLoading={isClockingOut}
                >
                  Ok, End Work
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AuthGuard>
  );
}
