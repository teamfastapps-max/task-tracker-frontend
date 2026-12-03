'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useListTasksQuery } from '@/store/api/tasksApi';
import { useListTeamsQuery } from '@/store/api/teamsApi';
import { useAppSelector } from '@/store/hooks';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { TaskStatus, TaskPriority } from '@/types';
import { formatDate, getInitials } from '@/lib/utils';
import {
  Search,
  Plus,
  Kanban,
  ListFilter,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';

export default function TasksListPage() {
  const { user } = useAppSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [teamFilter, setTeamFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const { data: tasksData, isLoading, isFetching } = useListTasksQuery(
    {
      page,
      page_size: pageSize,
      search: search.trim() || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      team_id: teamFilter || undefined,
      assigned_to_id: !isAdmin ? user?.id : undefined,
    },
    { skip: !user }
  );

  const { data: teamsData } = useListTeamsQuery();

  const tasks = tasksData?.items || [];
  const totalPages = tasksData?.total_pages || 1;

  const statuses: { label: string; value: TaskStatus | '' }[] = [
    { label: 'All', value: '' },
    { label: 'To Do', value: 'todo' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'In Review', value: 'in_review' },
    { label: 'Blocked', value: 'blocked' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title={isAdmin ? 'Tasks' : 'My Task'}
          rightAction={
            <Link
              href="/tasks/kanban"
              className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-[#A6B1D0] hover:text-white flex items-center space-x-1.5 transition-all"
            >
              <Kanban className="w-3.5 h-3.5 text-[#9B7BFF]" />
              <span className="hidden sm:inline">Kanban Board</span>
            </Link>
          }
        />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-5">
          {/* Top Controls: Search + Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#A6B1D0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search tasks by title or description..."
                className="w-full bg-[#0D1228] border border-[#252F55] text-white text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 placeholder-[#64748B] focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 outline-none transition-all"
              />
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {/* Teams Filter */}
              <select
                value={teamFilter}
                onChange={(e) => {
                  setTeamFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-[#7547FF] transition-all cursor-pointer"
              >
                <option value="">All Teams</option>
                {teamsData?.items?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value as TaskPriority | '');
                  setPage(1);
                }}
                className="bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-[#7547FF] transition-all cursor-pointer"
              >
                <option value="">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <Link
                href="/tasks/create"
                className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span className="hidden sm:inline">New Task</span>
              </Link>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
            {statuses.map((s) => (
              <button
                key={s.label}
                onClick={() => {
                  setStatusFilter(s.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === s.value
                    ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                    : 'bg-[#141B35] text-[#A6B1D0] hover:text-white border border-[#252F55]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Tasks Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No tasks found"
              description="No tasks match your selected filters. Create a new task or adjust your criteria."
              actionLabel="Create New Task"
              onAction={() => (window.location.href = '/tasks/create')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between group shadow-md"
                >
                  <div className="space-y-3">
                    {/* Top Row: Category + Priority */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        {task.category && (
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-wide"
                            style={{ backgroundColor: task.category.color || '#6366F1' }}
                          >
                            {task.category.name}
                          </span>
                        )}
                        <Badge variant="priority" priority={task.priority} />
                      </div>
                      <Badge variant="status" status={task.status} />
                    </div>

                    {/* Task Title */}
                    <h3 className="text-sm font-bold text-white group-hover:text-[#C8BFFF] transition-colors line-clamp-2 leading-snug">
                      {task.title}
                    </h3>

                    {/* Description */}
                    {task.description && (
                      <p className="text-xs text-[#A6B1D0] line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* Bottom Row: Due date & Assignee */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#252F55]/60 text-[11px] text-[#A6B1D0]">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#9B7BFF]" />
                      <span>{formatDate(task.due_date)}</span>
                    </div>

                    {task.assigned_to_user ? (
                      <div className="flex items-center space-x-1.5" title={`Assigned to ${task.assigned_to_user.first_name}`}>
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-[9px] text-white">
                          {getInitials(task.assigned_to_user.first_name, task.assigned_to_user.last_name)}
                        </div>
                        <span className="text-xs text-white truncate max-w-[80px]">
                          {task.assigned_to_user.first_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] italic text-[#64748B]">Unassigned</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-[#252F55]">
              <span className="text-xs text-[#A6B1D0]">
                Page <span className="font-bold text-white">{page}</span> of{' '}
                <span className="font-bold text-white">{totalPages}</span>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-xl bg-[#141B35] border border-[#252F55] text-[#A6B1D0] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page >= totalPages}
                  className="p-2 rounded-xl bg-[#141B35] border border-[#252F55] text-[#A6B1D0] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
