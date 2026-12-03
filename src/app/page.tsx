'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { TaskTrackerLogo } from '@/components/common/TaskTrackerLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ArrowRight, CheckCircle2, Shield, Zap } from 'lucide-react';

export default function WelcomePage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isInitialized, isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-[#080B1A] relative flex flex-col justify-between p-6 sm:p-12 overflow-hidden selection:bg-[#5528F5] selection:text-white">
      {/* Decorative ambient gradients */}
      <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[500px] h-[400px] bg-gradient-to-b from-[#5528F5]/25 to-transparent rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[450px] h-[450px] bg-[#7547FF]/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between max-w-5xl mx-auto w-full pt-4">
        <TaskTrackerLogo size="md" showText />
        <div className="flex items-center gap-3">
          <ThemeToggle alwaysShowLabels />
          <Link
            href="/login"
            className="text-sm font-semibold text-[#A6B1D0] hover:text-white px-4 py-2 rounded-xl hover:bg-[#141B35] transition-all"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto py-12 my-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#5528F5]/15 border border-[#5528F5]/30 text-[#C8BFFF] text-xs font-semibold mb-6">
          <Zap className="w-3.5 h-3.5 text-[#9B7BFF]" />
          <span>Next-Generation Engineering Velocity</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-5">
          Orchestrate Complex Projects with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9B7BFF] via-[#7547FF] to-[#5528F5]">
            Precision
          </span>
        </h1>

        <p className="text-base sm:text-lg text-[#A6B1D0] leading-relaxed max-w-lg mb-8">
          The high-velocity task and project management suite built for engineering teams, agile leaders, and modern builders.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-sm">
          <Link
            href="/register"
            className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-[0px_8px_24px_rgba(85,40,245,0.4)] hover:shadow-[0px_10px_28px_rgba(85,40,245,0.55)] hover:scale-[1.02] active:scale-[0.98] transition-all border border-[#7547FF]/40"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-[#141B35] hover:bg-[#192343] text-white font-semibold text-sm border border-[#252F55] hover:border-[#7547FF]/50 transition-all flex items-center justify-center"
          >
            I have an account
          </Link>
        </div>

        {/* Trust Points */}
        <div className="grid grid-cols-3 gap-6 pt-12 border-t border-[#252F55]/60 mt-12 w-full">
          <div className="flex flex-col items-center text-center">
            <CheckCircle2 className="w-5 h-5 text-[#10B981] mb-2" />
            <span className="text-xs font-bold text-white">Full Kanban</span>
            <span className="text-[11px] text-[#A6B1D0]">Real-time board</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Shield className="w-5 h-5 text-[#38BDF8] mb-2" />
            <span className="text-xs font-bold text-white">Role-Based</span>
            <span className="text-[11px] text-[#A6B1D0]">Enterprise RBAC</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Zap className="w-5 h-5 text-[#F59E0B] mb-2" />
            <span className="text-xs font-bold text-white">FastAPI Sync</span>
            <span className="text-[11px] text-[#A6B1D0]">Real-time audit log</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 text-xs text-[#64748B]">
        &copy; {new Date().getFullYear()} TaskTracker Inc. All rights reserved.
      </footer>
    </div>
  );
}
