'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, ArrowLeft, Plus } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { useGetUnreadCountQuery } from '@/store/api/notificationsApi';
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
  const unreadCount = unreadData?.unread_count || 0;

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-[#080B1A]/85 backdrop-blur-md border-b border-[#252F55] px-4 md:px-8 py-3.5">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Left section: Back button or Title */}
        <div className="flex items-center space-x-3">
          {showBack && (
            <button
              onClick={handleBack}
              className="p-2 -ml-2 rounded-xl text-[#A6B1D0] hover:text-white hover:bg-[#141B35] transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {title ? (
            <h1 className="text-lg md:text-xl font-bold text-white tracking-tight">{title}</h1>
          ) : (
            <div className="md:hidden flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xs text-white">
                TT
              </div>
              <span className="font-bold text-white text-base">TaskTracker</span>
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-2.5">
          {rightAction}

          {isAuthenticated && (
            <>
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

              {/* Avatar Link to Profile */}
              {user && (
                <Link
                  href="/profile"
                  className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xs text-white ring-1 ring-[#252F55] hover:ring-[#7547FF] transition-all"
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
