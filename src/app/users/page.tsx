'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useListUsersQuery,
  useUpdateUserMutation,
} from '@/store/api/usersApi';
import {
  useGetAdminUsersActivitySummaryQuery,
  AdminUserActivitySummary,
} from '@/store/api/attendanceApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { formatDateTime, getInitials } from '@/lib/utils';
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  PowerOff,
  Power,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut as LogOutIcon,
  Clock,
} from 'lucide-react';

function formatDurationHm(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  return `${hrs}Hrs ${mins}Min`;
}

export default function UserManagementPage() {
  const dispatch = useAppDispatch();
  const { user: currentUser } = useAppSelector((state) => state.auth);
  const isAdmin = currentUser?.role === 'admin';

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [userToToggle, setUserToToggle] = useState<{ id: string; name: string; isActive: boolean } | null>(null);

  const { data: usersData, isLoading } = useListUsersQuery({
    page,
    page_size: pageSize,
    is_active: activeFilter === 'all' ? undefined : activeFilter === 'active',
  });

  const { data: activitySummaries } = useGetAdminUsersActivitySummaryQuery(undefined, {
    skip: !isAdmin,
    refetchOnMountOrArgChange: true,
  });

  const activityByUserId = new Map<string, AdminUserActivitySummary>();
  activitySummaries?.forEach((item) => activityByUserId.set(item.user_id, item));

  const [updateUser, { isLoading: isToggling }] = useUpdateUserMutation();

  const users = usersData?.items || [];
  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.first_name.toLowerCase().includes(search.toLowerCase()) ||
      u.last_name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = usersData?.total_pages || 1;

  const handleToggleActive = async () => {
    if (!userToToggle) return;
    try {
      await updateUser({
        userId: userToToggle.id,
        body: { is_active: !userToToggle.isActive },
      }).unwrap();

      dispatch(
        showToast({
          message: `User ${userToToggle.isActive ? 'deactivated' : 'activated'} successfully`,
          type: 'success',
        })
      );
      setUserToToggle(null);
    } catch {
      dispatch(showToast({ message: 'Failed to update user status', type: 'error' }));
    }
  };

  return (
    <AuthGuard allowedRoles={['admin', 'manager']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title="User Directory"
          rightAction={
            currentUser?.role === 'admin' && (
              <Link
                href="/users/create"
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
              >
                <UserPlus className="w-4 h-4 stroke-[2.5]" />
                <span>New User</span>
              </Link>
            )
          }
        />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Header intro */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Organization Directory</h2>
              <p className="text-xs text-[#A6B1D0] mt-0.5">Control role assignments, accounts, and access state</p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#A6B1D0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl pl-9 pr-3.5 py-2 placeholder-[#64748B] focus:border-[#7547FF] outline-none transition-all"
                />
              </div>

              {/* Status filter */}
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value as any);
                  setPage(1);
                }}
                className="bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl px-3 py-2 outline-none focus:border-[#7547FF] cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Users Table / Card list */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              icon={<Users className="w-8 h-8" />}
              title="No users found"
              description="No registered users match your search criteria."
              actionLabel={currentUser?.role === 'admin' ? 'Create User' : undefined}
              onAction={() => (window.location.href = '/users/create')}
            />
          ) : (
            <div className="bg-[#141B35] border border-[#252F55] rounded-3xl overflow-hidden shadow-xl">
              <div className="divide-y divide-[#252F55]/60">
                {filteredUsers.map((u) => {
                  const activity = activityByUserId.get(u.id);
                  const activeSession = activity?.active_session;

                  return (
                  <div
                    key={u.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[#192343]/60 transition-colors"
                  >
                    <Link href={`/users/${u.id}`} className="flex items-start sm:items-center space-x-3.5 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xs text-white shrink-0 border border-[#252F55]">
                        {getInitials(u.first_name, u.last_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <h4 className="text-sm font-bold text-white truncate">
                            {u.first_name} {u.last_name}
                          </h4>
                          <Badge variant="role" role={u.role} />
                          {!u.is_active && (
                            <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-[#F43F5E]/20 text-[#F43F5E]">
                              Inactive
                            </span>
                          )}
                          {isAdmin && activeSession && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                activeSession.is_paused
                                  ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                                  : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                              }`}
                            >
                              {activeSession.is_paused ? 'Paused' : 'Working'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#A6B1D0] truncate mt-0.5">{u.email}</p>

                        {isAdmin && (
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-[#A6B1D0]">
                            <span className="inline-flex items-center gap-1">
                              <LogIn className="w-3 h-3 text-[#10B981]" />
                              Login:{' '}
                              <strong className="text-white">
                                {activity?.last_login_at ? formatDateTime(activity.last_login_at) : 'Never'}
                              </strong>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <LogOutIcon className="w-3 h-3 text-[#F43F5E]" />
                              Logout:{' '}
                              <strong className="text-white">
                                {activity?.last_logout_at ? formatDateTime(activity.last_logout_at) : 'Never'}
                              </strong>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#9B7BFF]" />
                              Total Work:{' '}
                              <strong className="text-[#9B7BFF]">
                                {formatDurationHm(activity?.total_completed_seconds || 0)}
                              </strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 shrink-0 self-end lg:self-center">
                      <Link
                        href={`/users/${u.id}`}
                        className="px-3 py-1.5 rounded-xl bg-[#0D1228] border border-[#252F55] hover:border-[#7547FF] text-xs font-semibold text-white transition-all"
                      >
                        Details
                      </Link>

                      <Link
                        href={`/users/${u.id}/edit`}
                        className="p-2 rounded-xl bg-[#0D1228] border border-[#252F55] text-[#A6B1D0] hover:text-white hover:border-[#7547FF] transition-all"
                        title="Edit User"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Link>

                      {u.id !== currentUser?.id && (
                        <button
                          onClick={() =>
                            setUserToToggle({
                              id: u.id,
                              name: `${u.first_name} ${u.last_name}`,
                              isActive: u.is_active,
                            })
                          }
                          className={`p-2 rounded-xl border transition-all ${
                            u.is_active
                              ? 'bg-[#0D1228] border-[#252F55] text-[#A6B1D0] hover:text-[#F43F5E] hover:border-[#F43F5E]/40'
                              : 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                          }`}
                          title={u.is_active ? 'Deactivate User' : 'Activate User'}
                        >
                          {u.is_active ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#A6B1D0]">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-xl bg-[#141B35] border border-[#252F55] text-[#A6B1D0] hover:text-white disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page >= totalPages}
                  className="p-2 rounded-xl bg-[#141B35] border border-[#252F55] text-[#A6B1D0] hover:text-white disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Deactivate User Modal */}
        <ConfirmationModal
          isOpen={!!userToToggle}
          onClose={() => setUserToToggle(null)}
          onConfirm={handleToggleActive}
          title={userToToggle?.isActive ? 'Deactivate Account?' : 'Activate Account?'}
          description={
            userToToggle?.isActive
              ? `Are you sure you want to deactivate ${userToToggle?.name}? They will not be able to log in or take actions until reactivated.`
              : `Are you sure you want to reactivate ${userToToggle?.name}? They will regain full workspace access.`
          }
          confirmLabel={userToToggle?.isActive ? 'Deactivate' : 'Activate'}
          variant={userToToggle?.isActive ? 'danger' : 'warning'}
          isLoading={isToggling}
        />
      </div>
    </AuthGuard>
  );
}
