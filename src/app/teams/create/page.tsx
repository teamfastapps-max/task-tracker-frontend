'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateTeamMutation } from '@/store/api/teamsApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';

export default function CreateTeamPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [createTeam, { isLoading }] = useCreateTeamMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (name.trim().length < 2) {
      setErrorMessage('Team name must be at least 2 characters long.');
      return;
    }

    try {
      const team = await createTeam({
        name: name.trim(),
        description: description.trim() || undefined,
      }).unwrap();

      dispatch(showToast({ message: 'Team created successfully!', type: 'success' }));
      router.push(`/teams/${team.id}`);
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to create team.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <AuthGuard allowedRoles={['admin', 'manager', 'team_lead']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/teams" title="Create New Team" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Create Team Workspace</h2>
            <p className="text-xs text-[#A6B1D0] mb-6">You will automatically be assigned as Team Leader.</p>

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
                placeholder="e.g. Core Platform Engineering"
                required
              />

              <div className="w-full space-y-1.5">
                <label className="block text-xs font-semibold text-[#A6B1D0]">Team Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe squad mission, responsibilities, or repositories..."
                  className="w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl p-3.5 placeholder-[#64748B] outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 resize-y transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
                <Button variant="secondary" type="button" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading}>
                  Create Team
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
