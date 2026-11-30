'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGetMyProfileQuery, useUpdateMyProfileMutation } from '@/store/api/usersApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { getInitials } from '@/lib/utils';
import { Mail, User } from 'lucide-react';

export default function EditProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { data: profile, isLoading: isProfileLoading } = useGetMyProfileQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateMyProfileMutation();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name);
      setLastName(profile.last_name);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage('First name and last name cannot be empty.');
      return;
    }

    try {
      await updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      }).unwrap();

      dispatch(showToast({ message: 'Profile updated successfully!', type: 'success' }));
      router.push('/profile');
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to update profile.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  if (isProfileLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/profile" title="Edit Profile" />
          <div className="max-w-xl mx-auto p-6 space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/profile" title="Edit Profile" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            {/* Avatar header */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-xl text-white shadow-xl mb-2">
                {getInitials(firstName, lastName)}
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight">Personal Details</h2>
              <p className="text-xs text-[#A6B1D0]">Keep your public workspace identity up to date</p>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email (Primary Key)"
                type="email"
                value={profile?.email || ''}
                disabled
                icon={<Mail className="w-4 h-4" />}
                className="opacity-60 cursor-not-allowed"
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First Name *"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  required
                  icon={<User className="w-4 h-4" />}
                />
                <Input
                  label="Last Name *"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  required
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
