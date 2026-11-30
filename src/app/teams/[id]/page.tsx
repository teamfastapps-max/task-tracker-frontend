'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  useGetTeamQuery,
  useDeleteTeamMutation,
  useAddTeamMemberMutation,
  useRemoveTeamMemberMutation,
} from '@/store/api/teamsApi';
import { useListUsersQuery } from '@/store/api/usersApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { Select } from '@/components/common/Select';
import { Skeleton } from '@/components/common/Skeleton';
import { TeamRole } from '@/types';
import { formatDate, getInitials } from '@/lib/utils';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Trash2,
  Edit2,
  LayoutDashboard,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

export default function TeamDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const teamId = params.id as string;
  const { user } = useAppSelector((state) => state.auth);

  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isDeleteTeamModalOpen, setIsDeleteTeamModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<TeamRole>('member');
  const [memberToRemove, setMemberToRemove] = useState<{ id: string; name: string } | null>(null);

  const { data: team, isLoading } = useGetTeamQuery(teamId, { skip: !teamId });
  const { data: usersData } = useListUsersQuery({ is_active: true });

  const [deleteTeam, { isLoading: isDeletingTeam }] = useDeleteTeamMutation();
  const [addMember, { isLoading: isAddingMember }] = useAddTeamMemberMutation();
  const [removeMember, { isLoading: isRemovingMember }] = useRemoveTeamMemberMutation();

  const isLeaderOrAdmin =
    user?.role === 'admin' ||
    user?.role === 'manager' ||
    team?.members?.some((m) => m.user_id === user?.id && m.team_role === 'leader');

  const handleDeleteTeam = async () => {
    try {
      await deleteTeam(teamId).unwrap();
      dispatch(showToast({ message: 'Team deleted successfully', type: 'success' }));
      router.push('/teams');
    } catch {
      dispatch(showToast({ message: 'Failed to delete team', type: 'error' }));
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      dispatch(showToast({ message: 'Please select a user to add', type: 'error' }));
      return;
    }

    try {
      await addMember({
        teamId,
        body: { user_id: selectedUserId, team_role: selectedRole },
      }).unwrap();

      dispatch(showToast({ message: 'Member added to team', type: 'success' }));
      setIsAddMemberModalOpen(false);
      setSelectedUserId('');
    } catch (err: any) {
      const msg = err?.data?.detail || 'Failed to add team member.';
      dispatch(showToast({ message: typeof msg === 'string' ? msg : 'Add member failed', type: 'error' }));
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      await removeMember({ teamId, userId: memberToRemove.id }).unwrap();
      dispatch(showToast({ message: 'Member removed from team', type: 'success' }));
      setMemberToRemove(null);
    } catch {
      dispatch(showToast({ message: 'Failed to remove member', type: 'error' }));
    }
  };

  if (isLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/teams" title="Team Details" />
          <div className="max-w-4xl mx-auto p-6 space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!team) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/teams" title="Team Not Found" />
          <div className="max-w-md mx-auto p-12 text-center">
            <p className="text-sm text-[#A6B1D0] mb-4">Team not found or removed.</p>
            <Button onClick={() => router.push('/teams')}>Return to Teams</Button>
          </div>
        </div>
      </AuthGuard>
    );
  }

  const existingMemberIds = team.members?.map((m) => m.user_id) || [];
  const candidateUsers = usersData?.items?.filter((u) => !existingMemberIds.includes(u.id)) || [];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          showBack
          backHref="/teams"
          title="Team Details"
          rightAction={
            isLeaderOrAdmin && (
              <div className="flex items-center space-x-2">
                <Link
                  href={`/teams/${teamId}/edit`}
                  className="p-2 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-[#A6B1D0] hover:text-white transition-colors"
                  title="Edit Team"
                >
                  <Edit2 className="w-4 h-4" />
                </Link>
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <button
                    onClick={() => setIsDeleteTeamModalOpen(true)}
                    className="p-2 rounded-xl bg-[#141B35] hover:bg-[#F43F5E]/20 border border-[#252F55] text-[#A6B1D0] hover:text-[#F43F5E] transition-colors"
                    title="Delete Team"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )
          }
        />

        <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Team Hero Card */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center text-white shadow-lg">
                  <Users className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight">{team.name}</h1>
                <p className="text-xs text-[#A6B1D0] max-w-lg leading-relaxed">
                  {team.description || 'No description provided.'}
                </p>
                <div className="text-[11px] text-[#64748B] pt-1">
                  Created {formatDate(team.created_at)}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <Link
                  href={`/dashboard/team/${teamId}`}
                  className="px-4 py-2.5 rounded-xl bg-[#0D1228] border border-[#252F55] hover:border-[#7547FF] text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#9B7BFF]" />
                  <span>Team Telemetry</span>
                </Link>
                {isLeaderOrAdmin && (
                  <Button
                    size="sm"
                    onClick={() => setIsAddMemberModalOpen(true)}
                    icon={<UserPlus className="w-4 h-4" />}
                  >
                    Add Member
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Members List Section */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252F55] pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Team Members</h3>
                <p className="text-xs text-[#A6B1D0]">Engineers and leaders belonging to this squad</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0D1228] border border-[#252F55] text-xs font-bold text-white">
                {team.members?.length || 0}
              </span>
            </div>

            <div className="divide-y divide-[#252F55]/60">
              {team.members?.map((member) => (
                <div key={member.id} className="py-3.5 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xs text-white">
                      {getInitials(member.user?.first_name, member.user?.last_name)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-white">
                          {member.user ? `${member.user.first_name} ${member.user.last_name}` : 'User'}
                        </span>
                        {member.team_role === 'leader' && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#5528F5]/25 border border-[#5528F5]/40 text-[#C8BFFF] text-[10px] font-bold uppercase">
                            <ShieldCheck className="w-3 h-3 text-[#9B7BFF]" />
                            <span>Lead</span>
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#A6B1D0]">{member.user?.email}</span>
                    </div>
                  </div>

                  {isLeaderOrAdmin && member.user_id !== user?.id && (
                    <button
                      onClick={() =>
                        setMemberToRemove({
                          id: member.user_id,
                          name: member.user ? `${member.user.first_name} ${member.user.last_name}` : 'Member',
                        })
                      }
                      className="p-2 text-[#A6B1D0] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 rounded-xl transition-colors"
                      title="Remove Member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Add Team Member Modal */}
        <Modal
          isOpen={isAddMemberModalOpen}
          onClose={() => setIsAddMemberModalOpen(false)}
          title="Add Member to Team"
          maxWidth="md"
        >
          <form onSubmit={handleAddMember} className="space-y-4">
            <Select
              label="Select Engineer / User *"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              options={[
                { value: '', label: 'Select a user...' },
                ...candidateUsers.map((u) => ({
                  value: u.id,
                  label: `${u.first_name} ${u.last_name} (${u.email})`,
                })),
              ]}
              required
            />

            <Select
              label="Team Role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as TeamRole)}
              options={[
                { value: 'member', label: 'Member' },
                { value: 'leader', label: 'Team Leader' },
              ]}
            />

            <div className="pt-3 flex justify-end space-x-2">
              <Button size="sm" variant="secondary" type="button" onClick={() => setIsAddMemberModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" type="submit" isLoading={isAddingMember}>
                Add to Team
              </Button>
            </div>
          </form>
        </Modal>

        {/* Remove Member Confirmation */}
        <ConfirmationModal
          isOpen={!!memberToRemove}
          onClose={() => setMemberToRemove(null)}
          onConfirm={handleRemoveMember}
          title="Remove Member?"
          description={`Are you sure you want to remove ${memberToRemove?.name} from this team?`}
          confirmLabel="Remove"
          isLoading={isRemovingMember}
        />

        {/* Delete Team Confirmation */}
        <ConfirmationModal
          isOpen={isDeleteTeamModalOpen}
          onClose={() => setIsDeleteTeamModalOpen(false)}
          onConfirm={handleDeleteTeam}
          title="Delete Team Workspace?"
          description="Are you sure you want to permanently delete this team? Team tasks will remain but team membership associations will be cleared."
          confirmLabel="Delete Team"
          isLoading={isDeletingTeam}
        />
      </div>
    </AuthGuard>
  );
}
