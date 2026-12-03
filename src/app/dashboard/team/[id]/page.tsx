'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGetTeamDashboardQuery } from '@/store/api/dashboardApi';
import { useGetTeamQuery } from '@/store/api/teamsApi';
import { useListTasksQuery } from '@/store/api/tasksApi';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import { formatDate, getInitials } from '@/lib/utils';
import { Users, CheckCircle2, Clock, AlertCircle, ArrowLeft, Plus, Calendar } from 'lucide-react';

export default function TeamDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.id as string;

  const { data: team, isLoading: isTeamLoading } = useGetTeamQuery(teamId, { skip: !teamId });
  const { data: metrics, isLoading: isMetricsLoading } = useGetTeamDashboardQuery(teamId, { skip: !teamId });
  const { data: tasksData, isLoading: isTasksLoading } = useListTasksQuery({ team_id: teamId, page: 1, page_size: 10 }, { skip: !teamId });

  const tasks = tasksData?.items || [];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/teams" title={team ? `${team.name} Dashboard` : 'Team Dashboard'} />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Header Card */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-[#5528F5]/20 border border-[#5528F5]/30 text-[#C8BFFF] text-xs font-semibold mb-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>Team Workspace</span>
                </div>
                {isTeamLoading ? (
                  <Skeleton className="h-8 w-48 mb-2" />
                ) : (
                  <h2 className="text-2xl font-bold text-white tracking-tight">{team?.name}</h2>
                )}
                <p className="text-xs text-[#A6B1D0] max-w-lg mt-1">
                  {team?.description || 'Team productivity and execution telemetry.'}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Link
                  href={`/teams/${teamId}`}
                  className="px-4 py-2 rounded-xl bg-[#0D1228] border border-[#252F55] hover:border-[#7547FF] text-white text-xs font-semibold transition-all"
                >
                  Manage Team
                </Link>
                <Link
                  href={`/tasks/create?team_id=${teamId}`}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Task</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Metric Tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <span className="text-xs text-[#A6B1D0] block mb-2 font-medium">Total Team Tasks</span>
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {isMetricsLoading ? <Skeleton className="h-8 w-12" /> : metrics?.total_tasks || 0}
              </div>
            </Card>

            <Card>
              <span className="text-xs text-[#10B981] block mb-2 font-medium flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Completed</span>
              </span>
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {isMetricsLoading ? <Skeleton className="h-8 w-12" /> : metrics?.completed_tasks || 0}
              </div>
            </Card>

            <Card>
              <span className="text-xs text-[#38BDF8] block mb-2 font-medium flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Pending / Active</span>
              </span>
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {isMetricsLoading ? <Skeleton className="h-8 w-12" /> : metrics?.pending_tasks || 0}
              </div>
            </Card>

            <Card>
              <span className="text-xs text-[#F43F5E] block mb-2 font-medium flex items-center space-x-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Overdue</span>
              </span>
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {isMetricsLoading ? <Skeleton className="h-8 w-12" /> : metrics?.overdue_tasks || 0}
              </div>
            </Card>
          </div>

          {/* Team Members Strip */}
          {team && team.members && team.members.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Team Members ({team.members.length})</h3>
              <div className="flex flex-wrap gap-2.5">
                {team.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center space-x-2.5 bg-[#141B35] border border-[#252F55] rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-[10px] text-white">
                      {getInitials(member.user?.first_name, member.user?.last_name)}
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {member.user ? `${member.user.first_name} ${member.user.last_name}` : 'Member'}
                      </p>
                      <span className="text-[10px] text-[#A6B1D0] capitalize">{member.team_role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Team Tasks */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white tracking-tight">Team Tasks</h3>
              <Link href={`/tasks?team_id=${teamId}`} className="text-xs text-[#9B7BFF] font-semibold hover:underline">
                View in Task Board &rarr;
              </Link>
            </div>

            {isTasksLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <Card className="text-center py-8">
                <p className="text-xs text-[#A6B1D0]">No tasks registered under this team yet.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    className="block bg-[#141B35] hover:bg-[#192343] border border-[#252F55] rounded-2xl p-4 transition-all"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h4 className="text-sm font-bold text-white truncate">{task.title}</h4>
                      <Badge variant="status" status={task.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#A6B1D0] pt-2 border-t border-[#252F55]/60">
                      <span>Assigned: {task.assigned_to_user ? `${task.assigned_to_user.first_name} ${task.assigned_to_user.last_name}` : 'Unassigned'}</span>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-[#9B7BFF]" />
                        <span>{formatDate(task.due_date)}</span>
                      </div>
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
