'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useChangePasswordMutation } from '@/store/api/usersApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage('Please fill in all password fields.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      }).unwrap();

      dispatch(showToast({ message: 'Password changed successfully!', type: 'success' }));
      router.push('/profile');
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to change password. Please verify current password.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/profile" title="Change Password" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF] mb-3 shadow-lg">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">Update Credentials</h2>
              <p className="text-xs text-[#A6B1D0]">Protect your account with a secure password</p>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Current Password *"
                type={showPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                icon={<Lock className="w-4 h-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <Input
                label="New Password *"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                icon={<Lock className="w-4 h-4" />}
              />

              <Input
                label="Confirm New Password *"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                icon={<Lock className="w-4 h-4" />}
              />

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
                <Button variant="secondary" type="button" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading}>
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
