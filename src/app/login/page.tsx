'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLoginMutation, useLogoutUserMutation } from '@/store/api/authApi';
import { useRecordLoginLocationMutation } from '@/store/api/locationsApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { logout } from '@/store/slices/authSlice';
import { LocationPermissionModal } from '@/components/common/LocationPermissionModal';
import { TaskTrackerLogo } from '@/components/common/TaskTrackerLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/attendance';
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // ── Location flow state ──────────────────────────────────────────────────
  // 'idle'      → user hasn't submitted yet
  // 'asking'    → login succeeded, now showing location popup
  // 'recording' → sending location to backend
  const [locationStep, setLocationStep] = useState<'idle' | 'asking' | 'recording'>('idle');

  const [login, { isLoading }] = useLoginMutation();
  const [logoutApi] = useLogoutUserMutation();
  const [recordLoginLocation] = useRecordLoginLocationMutation();
  const { refreshToken } = useAppSelector((state) => state.auth);

  // ── 1. Submit credentials ────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    try {
      await login({ email: email.trim(), password }).unwrap();
      // Credentials OK → now ask for location
      setLocationStep('asking');
    } catch (err: any) {
      const msg =
        err?.data?.detail ||
        err?.data?.message ||
        'Invalid email or password. Please try again.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  // ── 2a. User allowed location ────────────────────────────────────────────
  const handleLocationAllowed = async (coords: {
    latitude: number;
    longitude: number;
    address?: string;
  }) => {
    setLocationStep('recording');
    try {
      const record = await recordLoginLocation(coords).unwrap();
      // Store the location_id in localStorage so logout can reference it
      localStorage.setItem('tasktracker_location_id', record.id);
    } catch {
      // Non-blocking: location record failure should NOT block login
    }
    dispatch(showToast({ message: 'Welcome back! Signed in successfully.', type: 'success' }));
    router.push(redirectUrl);
  };

  // ── 2b. User denied location → auto logout ───────────────────────────────
  const handleLocationDenied = async () => {
    try {
      if (refreshToken) {
        await logoutApi({ refresh_token: refreshToken }).unwrap();
      }
    } catch {}
    dispatch(logout());
    setLocationStep('idle');
    setErrorMessage('Location access is required. You have been signed out.');
  };

  return (
    <>
      {/* Location Permission Popup — shown after successful credential check */}
      {locationStep === 'asking' || locationStep === 'recording' ? (
        <LocationPermissionModal
          onAllow={handleLocationAllowed}
          onDeny={handleLocationDenied}
          isSubmitting={locationStep === 'recording'}
        />
      ) : null}

      <main className="relative z-10 w-full max-w-md bg-[#141B35]/70 backdrop-blur-xl border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-[0px_16px_48px_rgba(8,11,26,0.9)]">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <TaskTrackerLogo size="lg" className="mb-3" />
          <h2 className="text-2xl font-bold text-white tracking-tight">Sign In to TaskTracker</h2>
          <p className="text-xs text-[#A6B1D0] mt-1">Enter your credentials to access your workspace</p>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold leading-relaxed animate-in fade-in">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            required
            autoComplete="email"
            icon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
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

          <Button type="submit" size="lg" isLoading={isLoading} className="mt-2">
            <div className="flex items-center justify-center gap-2">
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-5 p-3 rounded-xl bg-[#0D1228] border border-[#252F55]/80 text-[11px] text-[#A6B1D0] space-y-1">
          <p className="font-bold text-[#C8BFFF]">Backend Demo Credentials:</p>
          <p>Email: <code className="text-white font-mono">admin@example.com</code></p>
          <p>Password: <code className="text-white font-mono">admin12345</code></p>
        </div>

        {/* Footer Link to Register */}
        <p className="text-center text-xs text-[#A6B1D0] mt-6">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-bold text-[#9B7BFF] hover:text-[#C8BFFF] transition-colors underline underline-offset-4"
          >
            Sign Up
          </Link>
        </p>
      </main>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#080B1A] flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-[#5528F5] selection:text-white">
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle alwaysShowLabels />
      </div>
      {/* Ambient background lighting */}
      <div className="fixed top-[-100px] left-1/2 -translate-x-1/2 w-[450px] h-[350px] bg-[#5528F5]/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-100px] left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-[#7547FF]/15 rounded-full blur-[90px] pointer-events-none" />

      <Suspense fallback={<div className="text-center text-xs text-[#A6B1D0]">Loading Sign In...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
