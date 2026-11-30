'use client';

import { ReactNode } from 'react';
import { DesktopSidebar } from './DesktopSidebar';
import { BottomNav } from './BottomNav';
import { ToastContainer } from '@/components/common/Toast';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-[#080B1A] flex text-[#F8FAFC]">
      <DesktopSidebar />
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        <main className="flex-1">{children}</main>
        <BottomNav />
      </div>
      <ToastContainer />
    </div>
  );
}
