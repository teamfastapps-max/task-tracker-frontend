import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    'relative inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98]';

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded-lg space-x-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl space-x-2',
    lg: 'px-6 py-3.5 text-base rounded-xl space-x-2.5 w-full',
  };

  const variantClasses = {
    primary:
      'bg-gradient-to-r from-[#5528F5] to-[#7547FF] hover:from-[#4A20E0] hover:to-[#6839F0] text-white shadow-[0px_4px_16px_rgba(85,40,245,0.4)] hover:shadow-[0px_6px_22px_rgba(85,40,245,0.55)] border border-[#7547FF]/30',
    secondary:
      'bg-[#141B35] hover:bg-[#192343] text-[#A6B1D0] hover:text-white border border-[#252F55] hover:border-[#7547FF]/50 shadow-sm',
    danger:
      'bg-[#F43F5E] hover:bg-[#E11D48] text-white shadow-[0px_4px_16px_rgba(244,63,94,0.35)] hover:shadow-[0px_6px_20px_rgba(244,63,94,0.5)] border border-[#F43F5E]/40',
    ghost:
      'bg-transparent hover:bg-[#141B35]/60 text-[#A6B1D0] hover:text-white',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
}
