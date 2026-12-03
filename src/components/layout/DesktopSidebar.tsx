'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Kanban,
  CheckSquare,
  Users,
  FolderKanban,
  UserCheck,
  Bell,
  User,
  LogOut,
  PlusCircle,
  Shield,
  Layers,
  Clock,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLogoutUserMutation } from '@/store/api/authApi';
import { useRecordLogoutLocationMutation } from '@/store/api/locationsApi';
import { useGetAttendanceStatusQuery } from '@/store/api/attendanceApi';
import { useGetUnreadCountQuery } from '@/store/api/notificationsApi';
import { getInitials } from '@/lib/utils';

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, refreshToken, isAuthenticated } = useAppSelector((state) => state.auth);
  const [logoutApi] = useLogoutUserMutation();
  const [recordLogoutLocation] = useRecordLogoutLocationMutation();
  const { data: unreadData } = useGetUnreadCountQuery(undefined, { skip: !isAuthenticated });
  const { data: attendanceData } = useGetAttendanceStatusQuery(undefined, { skip: !isAuthenticated });
  const unreadCount = unreadData?.unread_count || 0;
  const activeSession = attendanceData?.active_session;
  const isClockedIn = !!activeSession;

  if (!isAuthenticated || !user) return null;

  const isAdminOrManager = user.role === 'admin' || user.role === 'manager';

  const handleLogout = async () => {
    const locationId = typeof window !== 'undefined'
      ? localStorage.getItem('tasktracker_location_id')
      : null;

    // ── Step 1: Record logout location FIRST (must finish before token is revoked) ──
    if (locationId && navigator.geolocation) {
      await new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              await recordLogoutLocation({
                location_id: locationId,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              }).unwrap();
            } catch { }
            localStorage.removeItem('tasktracker_location_id');
            resolve();
          },
          () => {
            // Denied or error — don't block logout
            localStorage.removeItem('tasktracker_location_id');
            resolve();
          },
          { timeout: 5000 }
        );
      });
    }

    // ── Step 2: Revoke token AFTER location is saved ──
    try {
      if (refreshToken) {
        await logoutApi({ refresh_token: refreshToken }).unwrap();
      }
    } catch { }
    router.push('/login');
  };

  const navLinks = [
    {
      title: 'DASHBOARDS',
      items: [
        { label: 'Work Clock', href: '/attendance', icon: Clock },
        { label: 'Personal Dashboard', href: '/dashboard', icon: LayoutDashboard },
        ...(user.role === 'admin' || user.role === 'manager'
          ? [{ label: 'Admin Dashboard', href: '/dashboard/admin', icon: Shield }]
          : []),
      ],
    },
    {
      title: 'TASKS & WORKFLOW',
      items: [
        { label: 'All Tasks', href: '/tasks', icon: CheckSquare },
        { label: 'Kanban Board', href: '/tasks/kanban', icon: Kanban },
        { label: 'New Task', href: '/tasks/create', icon: PlusCircle },
      ],
    },
    {
      title: 'COLLABORATION',
      items: [
        { label: 'My Teams', href: '/teams', icon: Users },
        ...(user.role === 'admin'
          ? [{ label: 'Categories', href: '/categories', icon: FolderKanban }]
          : []),
        ...(isAdminOrManager
          ? [{ label: 'User Directory', href: '/users', icon: UserCheck }]
          : []),
        {
          label: 'Notifications',
          href: '/notifications',
          icon: Bell,

        },
      ],
    },
    {
      title: 'SETTINGS',
      items: [{ label: 'My Profile', href: '/profile', icon: User }],
    },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-[#0D1228] border-r border-[#252F55] h-screen sticky top-0 shrink-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-[#252F55] flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center shadow-[0px_4px_16px_rgba(85,40,245,0.4)] group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold text-white tracking-tight">TaskTracker</span>
            <span className="block text-[10px] font-semibold text-[#A6B1D0] tracking-wider uppercase">Enterprise</span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 no-scrollbar">
        {navLinks.map((section, idx) => (
          <div key={idx} className="space-y-1.5">
            <p className="px-3 text-[10px] font-bold text-[#64748B] tracking-wider uppercase">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                    ? 'bg-gradient-to-r from-[#5528F5]/20 to-[#7547FF]/10 text-[#9B7BFF] border border-[#5528F5]/30 shadow-[0_0_15px_rgba(85,40,245,0.15)]'
                    : 'text-[#A6B1D0] hover:text-white hover:bg-[#141B35]/60'
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-[#9B7BFF]' : 'text-[#A6B1D0]'}`} />}
                    <span>{item.label}</span>
                  </div>
                  {item.href === '/attendance' && isClockedIn && (
                    <span
                      className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full border text-[9px] font-bold ${
                        activeSession?.is_paused
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                          : 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          activeSession?.is_paused ? 'bg-[#F59E0B]' : 'bg-[#10B981] animate-pulse'
                        }`}
                      />
                      <span>{activeSession?.is_paused ? 'PAUSED' : 'ON'}</span>
                    </span>
                  )}

                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-[#252F55] bg-[#0A0D1F]">
        <div className="flex items-center justify-between">
          <Link href="/profile" className="flex items-center space-x-3 min-w-0 flex-1 hover:opacity-80 transition-opacity">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7547FF] to-[#5528F5] flex items-center justify-center font-bold text-xs text-white shrink-0 border border-[#252F55]">
              {getInitials(user.first_name, user.last_name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {user.first_name} {user.last_name}
              </p>
              <span className="inline-block px-1.5 py-0.2 text-[9px] font-bold uppercase rounded bg-[#5528F5]/20 text-[#C8BFFF] border border-[#5528F5]/30">
                {user.role}
              </span>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 text-[#A6B1D0] hover:text-[#F43F5E] hover:bg-[#141B35] rounded-lg transition-colors ml-2"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
