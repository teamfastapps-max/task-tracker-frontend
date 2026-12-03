'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, ArrowLeft, Plus, Clock } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { useGetUnreadCountQuery } from '@/store/api/notificationsApi';
import { useGetAttendanceStatusQuery } from '@/store/api/attendanceApi';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { getInitials } from '@/lib/utils';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  rightAction?: React.ReactNode;
}

export function Header({ title, showBack = false, backHref, rightAction }: HeaderProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { data: unreadData } = useGetUnreadCountQuery(undefined, { skip: !isAuthenticated });
  const { data: attendanceData } = useGetAttendanceStatusQuery(undefined, { skip: !isAuthenticated });
  const unreadCount = unreadData?.unread_count || 0;
  const activeSession = attendanceData?.active_session;

  const [elapsedText, setElapsedText] = useState('');

  useEffect(() => {
    if (!activeSession) {
      setElapsedText('');
      return;
    }

    const updateElapsed = () => {
      const startMs = new Date(activeSession.clock_in_at).getTime();
      const priorPause = activeSession.total_pause_seconds || 0;
      const refMs =
        activeSession.is_paused && activeSession.paused_at
          ? new Date(activeSession.paused_at).getTime()
          : Date.now();
      const diff = Math.max(0, Math.floor((refMs - startMs) / 1000) - priorPause);

      const hrs = String(Math.floor(diff / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const secs = String(diff % 60).padStart(2, '0');
      setElapsedText(`${hrs}:${mins}:${secs}`);
    };

    updateElapsed();
    if (activeSession.is_paused) return;

    const timer = setInterval(updateElapsed, 1000);
    return () => clearInterval(timer);
  }, [activeSession]);

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-[#080B1A]/85 backdrop-blur-md border-b border-[#252F55] px-3 sm:px-4 md:px-8 py-3 sm:py-3.5 overflow-x-hidden">
      <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto min-w-0">
        {/* Left section: Back button or Title */}
        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
          {showBack && (
            <button
              onClick={handleBack}
              className="p-1.5 sm:p-2 -ml-1 sm:-ml-2 rounded-xl text-[#A6B1D0] hover:text-white hover:bg-[#141B35] transition-colors shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {title ? (
            <h1 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-tight truncate">
              {title}
            </h1>
          ) : (
            <div className="md:hidden flex items-center space-x-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xs text-white shrink-0">
                TT
              </div>
              <span className="font-bold text-white text-base truncate">TaskTracker</span>
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {rightAction}

          <ThemeToggle />

          {isAuthenticated && (
            <>
              {/* Live Work Clock Pill */}
              <Link
                href="/attendance"
                className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  activeSession
                    ? activeSession.is_paused
                      ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B] hover:bg-[#F59E0B]/25'
                      : 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981] hover:bg-[#10B981]/25'
                    : 'bg-[#141B35] border-[#252F55] text-[#A6B1D0] hover:text-white hover:border-[#7547FF]/50'
                }`}
                title="Open Work Clock"
              >
                {activeSession ? (
                  <>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeSession.is_paused ? 'bg-[#F59E0B]' : 'bg-[#10B981] animate-pulse'
                      }`}
                    />
                    <span className="font-mono font-bold">
                      {activeSession.is_paused ? `Paused ${elapsedText || '00:00:00'}` : elapsedText || '00:00:00'}
                    </span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-[#9B7BFF]" />
                    <span className="hidden sm:inline">Clock</span>
                  </>
                )}
              </Link>

              {/* Quick Create Task button for desktop */}
              <Link
                href="/tasks/create"
                className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-semibold shadow-[0_2px_12px_rgba(85,40,245,0.35)] hover:scale-102 transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>New Task</span>
              </Link>

              {/* Notifications */}
              <Link
                href="/notifications"
                className="relative p-2 rounded-xl text-[#A6B1D0] hover:text-white hover:bg-[#141B35] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#F43F5E] text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#080B1A]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* Avatar Link to Profile (hidden on narrow phones since BottomNav has More/Profile) */}
              {user && (
                <Link
                  href="/profile"
                  className="hidden sm:flex w-8 h-8 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] items-center justify-center font-bold text-xs text-white ring-1 ring-[#252F55] hover:ring-[#7547FF] transition-all shrink-0"
                >
                  {getInitials(user.first_name, user.last_name)}
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
