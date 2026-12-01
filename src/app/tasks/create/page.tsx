'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCreateTaskMutation } from '@/store/api/tasksApi';
import { useListCategoriesQuery } from '@/store/api/categoriesApi';
import { useListTeamsQuery } from '@/store/api/teamsApi';
import { useListUsersQuery } from '@/store/api/usersApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { TaskPriority, TaskStatus } from '@/types';
import { Calendar, Tag, Users, AlertCircle, Plus } from 'lucide-react';

export const dynamic = 'force-dynamic';

function CreateTaskForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const preselectedTeam = searchParams.get('team_id') || '';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [categoryId, setCategoryId] = useState('');
  const [teamId, setTeamId] = useState(preselectedTeam);
  const [assignedToId, setAssignedToId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [createTask, { isLoading }] = useCreateTaskMutation();
  const { data: categoriesData } = useListCategoriesQuery(undefined, { skip: !isAdmin });
  const { data: teamsData } = useListTeamsQuery(undefined, { skip: !isAdmin });
  const { data: usersData } = useListUsersQuery({ is_active: true }, { skip: !isAdmin });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (title.trim().length < 2) {
      setErrorMessage('Task title must be at least 2 characters long.');
      return;
    }

    try {
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        status,
        category_id: isAdmin ? categoryId || undefined : undefined,
        team_id: isAdmin ? teamId || undefined : undefined,
        assigned_to_id: isAdmin ? assignedToId || undefined : undefined,
        start_date: startDate ? new Date(startDate).toISOString() : undefined,
        due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
      }).unwrap();

      dispatch(showToast({ message: 'Task created successfully!', type: 'success' }));
      router.push(`/tasks/${task.id}`);
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to create task.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
      <h2 className="text-xl font-bold text-white mb-1">New Task Specification</h2>
      <p className="text-xs text-[#A6B1D0] mb-6">Define deliverables, workflow state, and assignment.</p>

      {errorMessage && (
        <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Task Title *"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Implement OAuth2 Refresh Token Rotation"
          required
        />

        <div className="w-full space-y-1.5">
          <label className="block text-xs font-semibold text-[#A6B1D0]">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide technical requirements, acceptance criteria, or context..."
            className="w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl p-3.5 placeholder-[#64748B] outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 resize-y transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            options={[
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />

          <Select
            label="Workflow Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            options={[
              { value: 'todo', label: 'To Do' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'in_review', label: 'In Review' },
              { value: 'blocked', label: 'Blocked' },
              { value: 'completed', label: 'Completed' },
            ]}
          />
        </div>

        {isAdmin && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                options={[
                  { value: '', label: 'Select Category...' },
                  ...(categoriesData?.items?.map((c) => ({ value: c.id, label: c.name })) || []),
                ]}
              />

              <Select
                label="Assigned Team"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                options={[
                  { value: '', label: 'Select Team...' },
                  ...(teamsData?.items?.map((t) => ({ value: t.id, label: t.name })) || []),
                ]}
              />
            </div>

            <Select
              label="Assignee"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              options={[
                { value: '', label: 'Unassigned' },
                ...(usersData?.items?.map((u) => ({
                  value: u.id,
                  label: `${u.first_name} ${u.last_name} (${u.email})`,
                })) || []),
              ]}
            />
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            icon={<Calendar className="w-4 h-4" />}
          />
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            icon={<Calendar className="w-4 h-4" />}
          />
        </div>

        <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
          <Button variant="secondary" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Create Task
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function CreateTaskPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/tasks" title="Create New Task" />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <Suspense fallback={<div className="text-center text-xs text-[#A6B1D0]">Loading form...</div>}>
            <CreateTaskForm />
          </Suspense>
        </div>
      </div>
    </AuthGuard>
  );
}

