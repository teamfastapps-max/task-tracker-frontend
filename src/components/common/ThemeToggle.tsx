'use client';

import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setTheme } from '@/store/slices/uiSlice';

interface ThemeToggleProps {
  compact?: boolean;
  alwaysShowLabels?: boolean;
  className?: string;
}

export function ThemeToggle({
  compact = false,
  alwaysShowLabels = false,
  className = '',
}: ThemeToggleProps) {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  const labelClass = alwaysShowLabels ? 'inline' : 'hidden sm:inline';

  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className={`inline-flex items-center p-0.5 rounded-xl bg-[#141B35] border border-[#252F55] shadow-sm ${className}`}
    >
      <button
        type="button"
        onClick={() => dispatch(setTheme('dark'))}
        aria-pressed={theme === 'dark'}
        title="Dark Mode"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white shadow-[0_2px_10px_rgba(85,40,245,0.4)]'
            : 'text-[#A6B1D0] hover:text-white'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        {!compact && <span className={labelClass}>Dark</span>}
      </button>

      <button
        type="button"
        onClick={() => dispatch(setTheme('light'))}
        aria-pressed={theme === 'light'}
        title="Light Mode"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          theme === 'light'
            ? 'bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white shadow-[0_2px_10px_rgba(85,40,245,0.3)]'
            : 'text-[#A6B1D0] hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        {!compact && <span className={labelClass}>Light</span>}
      </button>
    </div>
  );
}
