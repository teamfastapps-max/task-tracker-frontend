'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGetUserByIdQuery } from '@/store/api/usersApi';
import { useListTasksQuery } from '@/store/api/tasksApi';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import { formatDate, getInitials } from '@/lib/utils';
import { Mail, Shield, Calendar, Edit2, ListTodo } from 'lucide-react';

export default function UserDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const { data: user, isLoading: isUserLoading } = useGetUserByIdQuery(userId, { skip: !userId });
  const { data: tasksData, isLoading: isTasksLoading } = useListTasksQuery({ assigned_to_id: userId, page: 1, page_size: 10 }, { skip: !userId });

  const assignedTasks = tasksData?.items || [];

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
            <Link
              href={`/users/${userId}/edit`}
              className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-white flex items-center space-x-1.5 transition-all"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </Link>
          }
        />

        <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Hero Profile Card */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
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

          {/* Assigned Tasks */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl space-y-4">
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
