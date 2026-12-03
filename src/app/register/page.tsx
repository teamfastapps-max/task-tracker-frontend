'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRegisterMutation } from '@/store/api/authApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { TaskTrackerLogo } from '@/components/common/TaskTrackerLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [registerApi, { isLoading }] = useRegisterMutation();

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

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    try {
      await registerApi({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
      }).unwrap();

      dispatch(showToast({ message: 'Account created successfully! Welcome to TaskTracker.', type: 'success' }));
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Registration failed. This email may already be in use.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <div className="min-h-screen bg-[#080B1A] flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-[#5528F5] selection:text-white">
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle alwaysShowLabels />
      </div>
      {/* Ambient background lighting */}
      <div className="fixed top-[-100px] left-1/2 -translate-x-1/2 w-[450px] h-[350px] bg-[#5528F5]/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-100px] left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-[#7547FF]/15 rounded-full blur-[90px] pointer-events-none" />

      <main className="relative z-10 w-full max-w-md bg-[#141B35]/70 backdrop-blur-xl border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-[0px_16px_48px_rgba(8,11,26,0.9)] my-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <TaskTrackerLogo size="lg" className="mb-3" />
          <h2 className="text-2xl font-bold text-white tracking-tight">Create Account</h2>
          <p className="text-xs text-[#A6B1D0] mt-1">Get started with engineering task intelligence</p>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold leading-relaxed animate-in fade-in">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="John"
              required
              icon={<User className="w-4 h-4" />}
            />
            <Input
              label="Last Name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Doe"
              required
            />
          </div>

          <Input
            label="Work Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john.doe@company.com"
            required
            autoComplete="email"
            icon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            autoComplete="new-password"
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
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            required
            autoComplete="new-password"
            icon={<Lock className="w-4 h-4" />}
          />

          <Button type="submit" size="lg" isLoading={isLoading} className="mt-3">

            <div className="flex items-center justify-center gap-2">
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />

            </div>
          </Button>
        </form>

        {/* Footer Link to Sign In */}
        <p className="text-center text-xs text-[#A6B1D0] mt-6">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[#9B7BFF] hover:text-[#C8BFFF] transition-colors underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </main>
    </div>
  );
}
