import React from 'react';
import { TaskPriority, TaskStatus, UserRole } from '@/types';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'priority' | 'status' | 'role' | 'default';
  priority?: TaskPriority;
  status?: TaskStatus;
  role?: UserRole;
  className?: string;
}

export function Badge({ children, variant = 'default', priority, status, role, className = '' }: BadgeProps) {
  // Priority Variant
  if (variant === 'priority' || priority) {
    const p = priority || 'medium';
    switch (p) {
      case 'critical':
      case 'high':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30 ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F43F5E] mr-1.5 animate-pulse" />
            {p}
          </span>
        );
      case 'medium':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] mr-1.5" />
            Medium
          </span>
        );
      case 'low':
      default:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] mr-1.5" />
            Low
          </span>
        );
    }
  }

  // Status Variant
  if (variant === 'status' || status) {
    const s = status || 'todo';
    switch (s) {
      case 'completed':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 ${className}`}>
            Completed
          </span>
        );
      case 'in_progress':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#3B82F6]/15 text-[#38BDF8] border border-[#3B82F6]/30 ${className}`}>
            In Progress
          </span>
        );
      case 'in_review':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#8B5CF6]/15 text-[#C4B5FD] border border-[#8B5CF6]/30 ${className}`}>
            In Review
          </span>
        );
      case 'blocked':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30 ${className}`}>
            Blocked
          </span>
        );
      case 'cancelled':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#64748B]/15 text-[#94A3B8] border border-[#64748B]/30 ${className}`}>
            Cancelled
          </span>
        );
      case 'todo':
      default:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-[#191F3A] text-[#A6B1D0] border border-[#252F55] ${className}`}>
            To Do
          </span>
        );
    }
  }

  // Role Variant
  if (variant === 'role' || role) {
    const r = role || 'member';
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-[#5528F5]/20 text-[#C8BFFF] border border-[#5528F5]/30 ${className}`}>
        {r.replace('_', ' ')}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#141B35] text-[#A6B1D0] border border-[#252F55] ${className}`}>
      {children}
    </span>
  );
}
