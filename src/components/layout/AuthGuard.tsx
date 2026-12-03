'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { UserRole } from '@/types';
import { ShieldAlert, Layers } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isInitialized, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isInitialized, isAuthenticated, router, pathname]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-[#080B1A] flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center animate-pulse shadow-[0_0_30px_rgba(85,40,245,0.4)]">
          <Layers className="w-8 h-8 text-white" />
        </div>
        <p className="text-sm font-medium text-[#A6B1D0]">Initializing TaskTracker...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Role check
  if (allowedRoles && allowedRoles.length > 0 && user) {
    const hasRole = allowedRoles.includes(user.role);
    if (!hasRole) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 flex items-center justify-center mb-4 text-[#F43F5E]">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Access Restricted</h2>
          <p className="text-sm text-[#A6B1D0] max-w-md mb-6">
            Your current role (<span className="text-white font-semibold uppercase">{user.role}</span>) does not have permission to view this section.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 rounded-xl bg-[#141B35] border border-[#252F55] text-white text-sm font-semibold hover:border-[#7547FF] transition-all"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }
  }

  return <>{children}</>;
}
