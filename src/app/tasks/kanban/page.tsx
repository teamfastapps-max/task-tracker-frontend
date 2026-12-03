'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useListTasksQuery, useUpdateTaskMutation } from '@/store/api/tasksApi';
import { useAppSelector } from '@/store/hooks';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { TaskStatus } from '@/types';
import { formatDate } from '@/lib/utils';
import { Plus, List, Calendar } from 'lucide-react';

export default function KanbanBoardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const { data: tasksData, isLoading } = useListTasksQuery(
    {
      page: 1,
      page_size: 100,
      assigned_to_id: !isAdmin ? user?.id : undefined,
    },
    { skip: !user }
  );
  const [updateTask] = useUpdateTaskMutation();

  // ── Drag state ──────────────────────────────────────────────────────────
  const dragTaskId = useRef<string | null>(null);
  const dragFromStatus = useRef<TaskStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);   // for card opacity
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null); // for column highlight

  const allTasks = tasksData?.items || [];

  const columns: { title: string; status: TaskStatus; color: string }[] = [
    { title: 'To Do',       status: 'todo',        color: '#64748B' },
    { title: 'In Progress', status: 'in_progress', color: '#38BDF8' },
    { title: 'In Review',   status: 'in_review',   color: '#8B5CF6' },
    { title: 'Blocked',     status: 'blocked',     color: '#F43F5E' },
    { title: 'Completed',   status: 'completed',   color: '#10B981' },
  ];

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await updateTask({ taskId, body: { status: newStatus } }).unwrap();
    } catch {}
  };

  // Card drag start
  const onDragStart = (e: React.DragEvent, taskId: string, fromStatus: TaskStatus) => {
    dragTaskId.current = taskId;
    dragFromStatus.current = fromStatus;
    setDraggingId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  // Card drag end (cleanup regardless of drop success)
  const onDragEnd = () => {
    dragTaskId.current = null;
    dragFromStatus.current = null;
    setDraggingId(null);
    setDropTarget(null);
  };

  // Column drag over — must preventDefault to allow drop
  const onColumnDragOver = (e: React.DragEvent, colStatus: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget(colStatus);
  };

  const onColumnDragLeave = (e: React.DragEvent) => {
    // only clear if leaving the column entirely (not a child element)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDropTarget(null);
    }
  };

  // Drop on column
  const onColumnDrop = async (e: React.DragEvent, colStatus: TaskStatus) => {
    e.preventDefault();
    setDropTarget(null);

    const taskId = dragTaskId.current;
    const fromStatus = dragFromStatus.current;

    if (!taskId || fromStatus === colStatus) return; // same column → no-op

    try {
      await updateTask({ taskId, body: { status: colStatus } }).unwrap();
    } catch {}
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A] flex flex-col">
        <Header
          title="Kanban Board"
          rightAction={
            <div className="flex items-center space-x-2">
              <Link
                href="/tasks"
                className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-[#A6B1D0] hover:text-white flex items-center space-x-1.5 transition-all"
              >
                <List className="w-3.5 h-3.5 text-[#9B7BFF]" />
                <span className="hidden sm:inline">List View</span>
              </Link>
              <Link
                href="/tasks/create"
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </Link>
            </div>
          }
        />

        {/* ── Kanban Columns ─────────────────────────────────────────── */}
        <div className="flex-1 overflow-x-auto p-4 md:p-8 no-scrollbar">
          <div className="flex space-x-4 min-w-[1100px] pb-10">
            {columns.map((col) => {
              const columnTasks = allTasks.filter((t) => t.status === col.status);
              const isOver = dropTarget === col.status;

              return (
                <div
                  key={col.status}
                  /* ── droppable column ── */
                  onDragOver={(e) => onColumnDragOver(e, col.status)}
                  onDragLeave={onColumnDragLeave}
                  onDrop={(e) => onColumnDrop(e, col.status)}
                  className={`w-80 flex flex-col border rounded-3xl p-4 shrink-0 shadow-lg transition-all duration-200
                    ${isOver
                      ? 'bg-[#1A1040] border-[#7547FF] ring-2 ring-[#7547FF]/50 shadow-[0_0_20px_rgba(117,71,255,0.25)]'
                      : 'bg-[#0D1228] border-[#252F55]'
                    }`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#252F55]/60">
                    <div className="flex items-center space-x-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      <h3 className="text-sm font-bold text-white tracking-tight">{col.title}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#141B35] text-[11px] font-bold text-[#A6B1D0] border border-[#252F55]">
                      {columnTasks.length}
                    </span>
                  </div>

                  {/* Tasks Container */}
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[calc(100vh-230px)] pr-1 no-scrollbar">
                    {columnTasks.length === 0 ? (
                      /* Empty drop zone */
                      <div
                        className={`h-32 rounded-2xl border border-dashed flex flex-col items-center justify-center text-xs transition-all duration-200
                          ${isOver
                            ? 'border-[#7547FF] text-[#9B7BFF] bg-[#7547FF]/10'
                            : 'border-[#252F55] text-[#64748B]'
                          }`}
                      >
                        {isOver ? 'Drop here' : 'No tasks'}
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <div
                          key={task.id}
                          /* ── draggable card ── */
                          draggable
                          onDragStart={(e) => onDragStart(e, task.id, col.status)}
                          onDragEnd={onDragEnd}
                          className={`bg-[#141B35] border rounded-2xl p-4 transition-all duration-200 group relative shadow-md cursor-grab active:cursor-grabbing
                            ${draggingId === task.id
                              ? 'opacity-40 scale-95 border-[#7547FF]/40'
                              : 'hover:bg-[#192343] border-[#252F55] hover:border-[#7547FF]/50'
                            }`}
                        >
                          <Link href={`/tasks/${task.id}`} className="block" draggable={false}>
                            <div className="flex items-center justify-between gap-2 mb-2">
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

                            <h4 className="text-xs font-bold text-white group-hover:text-[#C8BFFF] transition-colors line-clamp-2 leading-snug">
                              {task.title}
                            </h4>
                          </Link>

                          {/* Quick Status Selector (kept for convenience) */}
                          <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#252F55]/60 text-[10px] text-[#A6B1D0]">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3 text-[#9B7BFF]" />
                              <span>{formatDate(task.due_date)}</span>
                            </div>

                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleStatusChange(task.id, e.target.value as TaskStatus)
                              }
                              onClick={(e) => e.stopPropagation()}
                              className="bg-[#0D1228] border border-[#252F55] rounded-lg text-[10px] text-white px-1.5 py-0.5 outline-none cursor-pointer"
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="in_review">In Review</option>
                              <option value="blocked">Blocked</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}

                    {/* Extra drop zone at bottom of non-empty columns */}
                    {columnTasks.length > 0 && isOver && (
                      <div className="h-14 rounded-2xl border-2 border-dashed border-[#7547FF] bg-[#7547FF]/10 flex items-center justify-center text-[#9B7BFF] text-xs font-semibold animate-pulse">
                        Drop here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
