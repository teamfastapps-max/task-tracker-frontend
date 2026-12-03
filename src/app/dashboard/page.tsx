'use client';

import Link from 'next/link';
import { useAppSelector } from '@/store/hooks';
import { useGetPersonalDashboardQuery } from '@/store/api/dashboardApi';
import { useGetMyTasksQuery } from '@/store/api/tasksApi';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import { formatDate } from '@/lib/utils';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Plus,
  ArrowRight,
  ListTodo,
  Calendar,
  Sparkles,
  Kanban,
} from 'lucide-react';

export default function PersonalDashboardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const { data: metrics, isLoading: isMetricsLoading, refetch: refetchMetrics } = useGetPersonalDashboardQuery();
  const { data: tasksData, isLoading: isTasksLoading } = useGetMyTasksQuery({ page: 1, page_size: 5 });

  const recentTasks = tasksData?.items || [];
  const total = (metrics?.assigned_tasks_count || 0);
  const completed = metrics?.completed_tasks_count || 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Welcome Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#141B35] via-[#192343] to-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#5528F5]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-1">
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#5528F5]/20 border border-[#5528F5]/30 text-[#C8BFFF] text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 text-[#9B7BFF]" />
                <span>Executive Productivity</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Hello, {user?.first_name || 'Engineer'} 👋
              </h2>
              <p className="text-xs sm:text-sm text-[#A6B1D0]">
                Here is your project velocity overview and assigned responsibilities.
              </p>
            </div>

            <div className="relative z-10 flex items-center space-x-3">
              <Link
                href="/tasks/create"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] hover:from-[#4A20E0] hover:to-[#6839F0] text-white text-xs sm:text-sm font-bold flex items-center space-x-2 shadow-[0_4px_16px_rgba(85,40,245,0.4)] transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Create Task</span>
              </Link>
              <Link
                href="/tasks/kanban"
                className="px-4 py-2.5 rounded-xl bg-[#141B35] hover:bg-[#192343] text-white text-xs sm:text-sm font-semibold border border-[#252F55] hover:border-[#7547FF]/50 transition-all flex items-center space-x-2"
              >
                <Kanban className="w-4 h-4 text-[#9B7BFF]" />
                <span className="hidden sm:inline">Kanban</span>
              </Link>
            </div>
          </div>

          {/* Metric Tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {/* Assigned Tasks */}
            <Card className="relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#A6B1D0]">Assigned Tasks</span>
                <div className="w-8 h-8 rounded-lg bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF]">
                  <ListTodo className="w-4 h-4" />
                </div>
              </div>
              {isMetricsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {metrics?.assigned_tasks_count || 0}
                </div>
              )}
              <span className="text-[11px] text-[#A6B1D0] mt-1 block">Active commitments</span>
            </Card>

            {/* In Progress */}
            <Card className="relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#A6B1D0]">In Progress</span>
                <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#38BDF8]">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              {isMetricsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {metrics?.in_progress_tasks_count || 0}
                </div>
              )}
              <span className="text-[11px] text-[#38BDF8] mt-1 block font-medium">Under active sprint</span>
            </Card>

            {/* Completed */}
            <Card className="relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#A6B1D0]">Completed</span>
                <div className="w-8 h-8 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              {isMetricsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {metrics?.completed_tasks_count || 0}
                </div>
              )}
              <span className="text-[11px] text-[#10B981] mt-1 block font-medium">Successfully delivered</span>
            </Card>

            {/* Overdue */}
            <Card className="relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#A6B1D0]">Overdue</span>
                <div className="w-8 h-8 rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 flex items-center justify-center text-[#F43F5E]">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              {isMetricsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {metrics?.overdue_tasks_count || 0}
                </div>
              )}
              <span className="text-[11px] text-[#F43F5E] mt-1 block font-medium">Past deadline</span>
            </Card>
          </div>

          {/* Progress / Completion Rate */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-[#9B7BFF]" />
                <h3 className="text-sm font-bold text-white">Completion Velocity</h3>
              </div>
              <span className="text-sm font-bold text-[#9B7BFF]">{completionRate}%</span>
            </div>
            <div className="w-full h-3 bg-[#0D1228] border border-[#252F55] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#5528F5] to-[#10B981] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(completionRate, 5)}%` }}
              />
            </div>
          </Card>

          {/* Recent Assigned Tasks Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">My Recent Tasks</h3>
                <p className="text-xs text-[#A6B1D0]">Latest tasks assigned to you across teams</p>
              </div>
              <Link
                href="/tasks"
                className="text-xs font-semibold text-[#9B7BFF] hover:text-[#C8BFFF] flex items-center space-x-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isTasksLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : recentTasks.length === 0 ? (
              <Card className="text-center py-10">
                <ListTodo className="w-10 h-10 text-[#64748B] mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white">No tasks assigned</h4>
                <p className="text-xs text-[#A6B1D0] mt-1">You currently have no tasks assigned to you.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    className="block bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-4 transition-all duration-200 group"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center space-x-2">
                        {task.category && (
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                            style={{ backgroundColor: task.category.color || '#6366F1' }}
                          >
                            {task.category.name}
                          </span>
                        )}
                        <Badge variant="priority" priority={task.priority} />
                      </div>
                      <Badge variant="status" status={task.status} />
                    </div>

                    <h4 className="text-sm font-bold text-white group-hover:text-[#C8BFFF] transition-colors truncate">
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="text-xs text-[#A6B1D0] line-clamp-1 mt-1">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-[#A6B1D0] mt-3 pt-2.5 border-t border-[#252F55]/60">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-[#9B7BFF]" />
                        <span>Due: {formatDate(task.due_date)}</span>
                      </div>
                      <span className="text-[#9B7BFF] font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center">
                        Details &rarr;
                      </span>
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
