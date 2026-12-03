'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateUserMutation } from '@/store/api/usersApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { UserRole } from '@/types';
import { User, Mail, Lock, Shield } from 'lucide-react';

export default function CreateUserPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('member');
  const [errorMessage, setErrorMessage] = useState('');

  const [createUser, { isLoading }] = useCreateUserMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!firstName || !lastName || !email || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    try {
      const user = await createUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        role,
      }).unwrap();

      dispatch(showToast({ message: 'User provisioned successfully!', type: 'success' }));
      router.push(`/users/${user.id}`);
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to create user.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <AuthGuard allowedRoles={['admin']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/users" title="Create New User" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Provision New Account</h2>
            <p className="text-xs text-[#A6B1D0] mb-6">Create credentials and assign organization access tier.</p>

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
                  placeholder="Jane"
                  required
                />
                <Input
                  label="Last Name *"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Smith"
                  required
                />
              </div>

              <Input
                label="Email Address *"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.smith@company.com"
                required
                icon={<Mail className="w-4 h-4" />}
              />

              <Input
                label="Initial Password *"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
                icon={<Lock className="w-4 h-4" />}
              />

              <Select
                label="Organization Role *"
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

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
                <Button variant="secondary" type="button" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading}>
                  Create User
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
