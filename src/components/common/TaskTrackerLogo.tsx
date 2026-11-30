import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export function TaskTrackerLogo({ size = 'md', showText = false, className = '' }: LogoProps) {
  const sizeMap = {
    sm: { box: 'w-8 h-8', svg: 'w-5 h-5', text: 'text-base' },
    md: { box: 'w-10 h-10', svg: 'w-6 h-6', text: 'text-lg' },
    lg: { box: 'w-14 h-14', svg: 'w-8 h-8', text: 'text-2xl' },
    xl: { box: 'w-20 h-20', svg: 'w-12 h-12', text: 'text-3xl' },
  };

  const current = sizeMap[size];

  return (
    <div className={`inline-flex items-center space-x-3 select-none ${className}`}>
      <div className={`relative ${current.box} flex items-center justify-center shrink-0`}>
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-[#5528F5] rounded-2xl blur-lg opacity-60 animate-pulse" />
        {/* Container */}
        <div className={`relative z-10 ${current.box} bg-[#141B35] border border-[#252F55] rounded-2xl flex items-center justify-center shadow-xl`}>
          <svg
            className={`${current.svg} drop-shadow-[0_0_12px_rgba(101,71,255,0.85)]`}
            fill="none"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Top Face */}
            <polygon fill="#8C6AFF" points="24,6 42,16 24,26 6,16" />
            {/* Right Face */}
            <polygon fill="#5528F5" points="24,26 42,16 42,35 24,45" />
            {/* Left Face */}
            <polygon fill="#3B12D0" points="6,16 24,26 24,45 6,35" />
            {/* Accent Highlight Lines */}
            <line x1="24" y1="26" x2="24" y2="45" stroke="#A78BFA" strokeWidth="1" strokeOpacity="0.4" />
            <line x1="24" y1="6" x2="24" y2="26" stroke="#C4B5FD" strokeWidth="1" strokeOpacity="0.6" />
          </svg>
        </div>
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold text-white tracking-tight ${current.text}`}>TaskTracker</span>
          <span className="text-[10px] font-semibold text-[#A6B1D0] tracking-wider uppercase">Enterprise</span>
        </div>
      )}
    </div>
  );
}
