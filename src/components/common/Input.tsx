import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, rightElement, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-[#A6B1D0] tracking-wide">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 pointer-events-none text-[#A6B1D0]">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl py-2.5 px-3.5 placeholder-[#64748B] transition-all duration-200 outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 disabled:opacity-50 disabled:bg-[#080B1A] ${
              icon ? 'pl-10' : ''
            } ${rightElement ? 'pr-10' : ''} ${error ? 'border-[#F43F5E] focus:border-[#F43F5E] focus:ring-[#F43F5E]/20' : ''} ${className}`}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3.5 flex items-center text-[#A6B1D0]">
              {rightElement}
            </div>
          )}
        </div>
        {error && <p className="text-xs font-medium text-[#F43F5E] mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
