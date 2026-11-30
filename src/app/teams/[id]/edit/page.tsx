'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetTeamQuery, useUpdateTeamMutation } from '@/store/api/teamsApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';

export default function EditTeamPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const teamId = params.id as string;

  const { data: team, isLoading: isTeamLoading } = useGetTeamQuery(teamId, { skip: !teamId });
  const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (team) {
      setName(team.name);
      setDescription(team.description || '');
    }
  }, [team]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (name.trim().length < 2) {
      setErrorMessage('Team name must be at least 2 characters long.');
      return;
    }

    try {
      await updateTeam({
        teamId,
        body: {
          name: name.trim(),
          description: description.trim() || null,
        },
      }).unwrap();

      dispatch(showToast({ message: 'Team updated successfully', type: 'success' }));
      router.push(`/teams/${teamId}`);
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to update team.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  if (isTeamLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref={`/teams/${teamId}`} title="Edit Team" />
          <div className="max-w-xl mx-auto p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['admin', 'manager', 'team_lead']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref={`/teams/${teamId}`} title="Edit Team" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Edit Team Details</h2>
            <p className="text-xs text-[#A6B1D0] mb-6">Modify team workspace name and description.</p>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Team Name *"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="w-full space-y-1.5">
                <label className="block text-xs font-semibold text-[#A6B1D0]">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl p-3.5 placeholder-[#64748B] outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 resize-y transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
                <Button variant="secondary" type="button" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isUpdating}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
