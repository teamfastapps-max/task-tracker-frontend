'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, CheckSquare, Plus, Users, Menu, Bell } from 'lucide-react';
import { useGetUnreadCountQuery } from '@/store/api/notificationsApi';
import { useAppSelector } from '@/store/hooks';

export function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { data: unreadData } = useGetUnreadCountQuery(undefined, { skip: !isAuthenticated });
  const unreadCount = unreadData?.unread_count || 0;

  if (!isAuthenticated) return null;

  const isHomeActive = pathname.startsWith('/dashboard');
  const isTasksActive = pathname.startsWith('/tasks') && pathname !== '/tasks/create';
  const isTeamsActive = pathname.startsWith('/teams');
  const isNotificationsActive = pathname.startsWith('/notifications');
  const isMoreActive = pathname.startsWith('/profile') || pathname.startsWith('/categories') || pathname.startsWith('/users');

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D1228]/95 backdrop-blur-lg border-t border-[#252F55] px-4 py-2 safe-area-pb">
      <div className="flex items-center justify-around relative max-w-md mx-auto">
        {/* Home */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center py-1 flex-1 transition-all ${
            isHomeActive ? 'text-[#9B7BFF]' : 'text-[#A6B1D0] hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-semibold tracking-wider">Home</span>
          {isHomeActive && <span className="w-1 h-1 bg-[#9B7BFF] rounded-full mt-0.5" />}
        </Link>

        {/* Tasks */}
        <Link
          href="/tasks"
          className={`flex flex-col items-center justify-center py-1 flex-1 transition-all ${
            isTasksActive ? 'text-[#9B7BFF]' : 'text-[#A6B1D0] hover:text-white'
          }`}
        >
          <CheckSquare className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-semibold tracking-wider">Tasks</span>
          {isTasksActive && <span className="w-1 h-1 bg-[#9B7BFF] rounded-full mt-0.5" />}
        </Link>

        {/* Center Floating Plus Button */}
        <div className="relative -top-5 flex-1 flex justify-center">
          <Link
            href="/tasks/create"
            className="w-13 h-13 w-[52px] h-[52px] rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center text-white shadow-[0px_8px_24px_rgba(85,40,245,0.45)] hover:scale-105 active:scale-95 transition-all border-2 border-[#0D1228]"
            aria-label="Create Task"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </Link>
        </div>

        {/* Teams */}
        <Link
          href="/teams"
          className={`flex flex-col items-center justify-center py-1 flex-1 transition-all ${
            isTeamsActive ? 'text-[#9B7BFF]' : 'text-[#A6B1D0] hover:text-white'
          }`}
        >
          <Users className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-semibold tracking-wider">Teams</span>
          {isTeamsActive && <span className="w-1 h-1 bg-[#9B7BFF] rounded-full mt-0.5" />}
        </Link>

        {/* More / Profile */}
        <Link
          href="/profile"
          className={`flex flex-col items-center justify-center py-1 flex-1 transition-all relative ${
            isMoreActive ? 'text-[#9B7BFF]' : 'text-[#A6B1D0] hover:text-white'
          }`}
        >
          <div className="relative">
            <Menu className="w-5 h-5 mb-1" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1.5 w-3.5 h-3.5 bg-[#F43F5E] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold tracking-wider">More</span>
          {isMoreActive && <span className="w-1 h-1 bg-[#9B7BFF] rounded-full mt-0.5" />}
        </Link>
      </div>
    </nav>
  );
}
