'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGetMyProfileQuery } from '@/store/api/usersApi';
import { useLogoutUserMutation } from '@/store/api/authApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { formatDate, getInitials } from '@/lib/utils';
import {
  User,
  Mail,
  Shield,
  KeyRound,
  LogOut,
  ChevronRight,
  FolderKanban,
  Users,
  CheckSquare,
  Sparkles,
  Clock,
  Palette,
} from 'lucide-react';

export default function MyProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { refreshToken, user } = useAppSelector((state) => state.auth);

  const { data: profile, isLoading } = useGetMyProfileQuery();
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutUserMutation();

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await logoutApi({ refresh_token: refreshToken }).unwrap();
      }
    } catch {}
    dispatch(showToast({ message: 'Signed out successfully', type: 'info' }));
    router.push('/login');
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header title="My Profile" />

        <div className="max-w-2xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Profile Header Hero */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#5528F5]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] p-1 flex items-center justify-center font-extrabold text-2xl text-white shadow-[0_0_24px_rgba(85,40,245,0.45)] ring-2 ring-[#7547FF]/40">
                {isLoading ? <Skeleton className="w-full h-full rounded-full" /> : getInitials(profile?.first_name, profile?.last_name)}
              </div>
            </div>

            <h2 className="text-xl font-bold text-white tracking-tight">
              {isLoading ? <Skeleton className="h-6 w-36 mx-auto" /> : `${profile?.first_name} ${profile?.last_name}`}
            </h2>

            <div className="flex items-center space-x-2 text-xs text-[#A6B1D0] mt-1">
              <Mail className="w-3.5 h-3.5" />
              <span>{profile?.email}</span>
            </div>

            <div className="mt-3 flex items-center space-x-2">
              <Badge variant="role" role={profile?.role} />
              <span className="text-[11px] font-semibold text-[#10B981] bg-[#10B981]/15 px-2.5 py-0.5 rounded-full border border-[#10B981]/30">
                Active Member
              </span>
            </div>

            <p className="text-[11px] text-[#64748B] mt-3">
              Member since {formatDate(profile?.created_at)}
            </p>
          </div>

          {/* Account Actions Navigation List */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 shadow-xl divide-y divide-[#252F55]/60">
            <div className="flex items-center justify-between p-3.5 rounded-xl gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF]">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Theme Mode</h4>
                  <p className="text-[11px] text-[#A6B1D0]">Switch between Dark and Light appearance</p>
                </div>
              </div>
              <ThemeToggle alwaysShowLabels />
            </div>

            <Link
              href="/attendance"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#192343] transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#C8BFFF] transition-colors">
                    Work Clock & Attendance
                  </h4>
                  <p className="text-[11px] text-[#A6B1D0]">Start/end work timer and view shift logs</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A6B1D0] group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/profile/edit"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#192343] transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF]">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#C8BFFF] transition-colors">
                    Edit Personal Information
                  </h4>
                  <p className="text-[11px] text-[#A6B1D0]">Change your first name and last name</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A6B1D0] group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/profile/change-password"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#192343] transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#38BDF8]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#C8BFFF] transition-colors">
                    Change Password
                  </h4>
                  <p className="text-[11px] text-[#A6B1D0]">Update your account security credentials</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A6B1D0] group-hover:translate-x-1 transition-transform" />
            </Link>

            {(profile?.role || user?.role) === 'admin' && (
              <Link
                href="/categories"
                className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#192343] transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white group-hover:text-[#C8BFFF] transition-colors">
                      Categories
                    </h4>
                    <p className="text-[11px] text-[#A6B1D0]">View task classification taxonomy</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#A6B1D0] group-hover:translate-x-1 transition-transform" />
              </Link>
            )}

            {/* Logout button */}
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center justify-between p-3.5 rounded-xl hover:bg-[#F43F5E]/10 transition-colors group text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 flex items-center justify-center text-[#F43F5E]">
                  <LogOut className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F43F5E]">Sign Out</h4>
                  <p className="text-[11px] text-[#A6B1D0]">End active session on this device</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A6B1D0] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
