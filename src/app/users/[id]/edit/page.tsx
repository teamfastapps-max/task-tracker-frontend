'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetUserByIdQuery, useUpdateUserMutation } from '@/store/api/usersApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { UserRole } from '@/types';

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const userId = params.id as string;

  const { data: user, isLoading: isUserLoading } = useGetUserByIdQuery(userId, { skip: !userId });
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<UserRole>('member');
  const [isActive, setIsActive] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name);
      setLastName(user.last_name);
      setRole(user.role);
      setIsActive(user.is_active);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage('First and last name are required.');
      return;
    }

    try {
      await updateUser({
        userId,
        body: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          role,
          is_active: isActive,
        },
      }).unwrap();

      dispatch(showToast({ message: 'User updated successfully', type: 'success' }));
      router.push(`/users/${userId}`);
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to update user.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  if (isUserLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref={`/users/${userId}`} title="Edit User" />
          <div className="max-w-xl mx-auto p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['admin', 'manager']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref={`/users/${userId}`} title="Edit User" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Edit User Profile</h2>
            <p className="text-xs text-[#A6B1D0] mb-6">Modify user profile, permissions tier, or account status.</p>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First Name *"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
                <Input
                  label="Last Name *"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>

              <Select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                options={[
                  { value: 'member', label: 'Member' },
                  { value: 'developer', label: 'Developer' },
                  { value: 'team_lead', label: 'Team Lead' },
                  { value: 'manager', label: 'Manager' },
                  { value: 'admin', label: 'Admin' },
                ]}
              />

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0D1228] border border-[#252F55]">
                <div>
                  <span className="text-xs font-semibold text-white block">Account Active</span>
                  <span className="text-[11px] text-[#A6B1D0]">When inactive, user cannot log in</span>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 rounded accent-[#5528F5] cursor-pointer"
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
