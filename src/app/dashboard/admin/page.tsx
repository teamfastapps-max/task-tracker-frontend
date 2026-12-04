'use client';

import Link from 'next/link';
import { useGetAdminDashboardQuery } from '@/store/api/dashboardApi';
import { useAppSelector } from '@/store/hooks';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Skeleton } from '@/components/common/Skeleton';
import { MonthlyWorkingHoursChart } from '@/components/admin/MonthlyWorkingHoursChart';
import {
  Shield,
  Users,
  CheckCircle2,
  FolderKanban,
  CheckSquare,
  AlertCircle,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const { data: stats, isLoading } = useGetAdminDashboardQuery();

  return (
    <AuthGuard allowedRoles={['admin', 'manager']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header title="Admin Console" />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Executive Overview Header */}
          <div className="bg-gradient-to-r from-[#141B35] via-[#192343] to-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center shadow-[0_0_20px_rgba(85,40,245,0.4)] text-white">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-2xl font-bold text-white tracking-tight">System Telemetry</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] text-[10px] font-bold uppercase tracking-wider">
                    Operational
                  </span>
                </div>
                <p className="text-xs text-[#A6B1D0]">Enterprise aggregate metrics and organization state</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Link
                href="/users"
                className="px-4 py-2.5 rounded-xl bg-[#5528F5] hover:bg-[#471FD8] text-white text-xs font-bold transition-all flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
              >
                <UserCheck className="w-4 h-4" />
                <span>Manage Users</span>
              </Link>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <Card>
              <span className="text-[11px] font-semibold text-[#A6B1D0] block mb-1">Total Users</span>
              <div className="text-2xl font-extrabold text-white">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.total_users || 0}
              </div>
            </Card>

            <Card>
              <span className="text-[11px] font-semibold text-[#10B981] block mb-1">Active Users</span>
              <div className="text-2xl font-extrabold text-[#10B981]">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.active_users || 0}
              </div>
            </Card>

            <Card>
              <span className="text-[11px] font-semibold text-[#38BDF8] block mb-1">Total Teams</span>
              <div className="text-2xl font-extrabold text-white">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.total_teams || 0}
              </div>
            </Card>

            <Card>
              <span className="text-[11px] font-semibold text-[#A6B1D0] block mb-1">Total Tasks</span>
              <div className="text-2xl font-extrabold text-white">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.total_tasks || 0}
              </div>
            </Card>

            <Card>
              <span className="text-[11px] font-semibold text-[#10B981] block mb-1">Completed</span>
              <div className="text-2xl font-extrabold text-[#10B981]">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.completed_tasks || 0}
              </div>
            </Card>

            <Card>
              <span className="text-[11px] font-semibold text-[#F43F5E] block mb-1">Overdue</span>
              <div className="text-2xl font-extrabold text-[#F43F5E]">
                {isLoading ? <Skeleton className="h-7 w-10" /> : stats?.overdue_tasks || 0}
              </div>
            </Card>
          </div>

          {/* Employee Per-Month Working Hours Bar Graph (Admin Only) */}
          {user?.role === 'admin' && <MonthlyWorkingHoursChart showUserSelector />}

          {/* Quick Management Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <Link
              href="/users"
              className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF] mb-3 group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">User Management &amp; Attendance</h4>
              <p className="text-xs text-[#A6B1D0] mb-4">
                View login/logout logs, total working time, profiles, roles, and account activity.
              </p>
              <span className="text-xs font-semibold text-[#9B7BFF] flex items-center space-x-1">
                <span>Manage Users</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/teams"
              className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#38BDF8] mb-3 group-hover:scale-105 transition-transform">
                <FolderKanban className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Team Workspace</h4>
              <p className="text-xs text-[#A6B1D0] mb-4">
                Inspect cross-functional engineering teams, manage membership, and adjust lead roles.
              </p>
              <span className="text-xs font-semibold text-[#38BDF8] flex items-center space-x-1">
                <span>Manage Teams</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            {user?.role === 'admin' && (
              <Link
                href="/categories"
                className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] mb-3 group-hover:scale-105 transition-transform">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">Taxonomy & Categories</h4>
                <p className="text-xs text-[#A6B1D0] mb-4">
                  Configure task classification badges, colors, and workflows across the organization.
                </p>
                <span className="text-xs font-semibold text-[#10B981] flex items-center space-x-1">
                  <span>Manage Categories</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
