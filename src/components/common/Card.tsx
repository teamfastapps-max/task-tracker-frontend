import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  elevated?: boolean;
  hoverable?: boolean;
  className?: string;
}

export function Card({
  children,
  elevated = false,
  hoverable = false,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#252F55] p-5 transition-all duration-200 ${
        elevated ? 'bg-[#192343] shadow-[0px_8px_32px_rgba(8,11,26,0.75)]' : 'bg-[#141B35]'
      } ${
        hoverable ? 'hover:border-[#7547FF]/50 hover:shadow-[0px_6px_20px_rgba(85,40,245,0.15)] cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
