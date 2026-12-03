'use client';

import React, { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removeToast } from '@/store/slices/uiSlice';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface ToastItemProps {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  onDismiss: (id: string) => void;
}

function ToastItem({ id, message, type, onDismiss }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, 3500);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const isSuccess = type === 'success';
  const isError = type === 'error';

  return (
    <div
      className={`pointer-events-auto flex items-center justify-between p-3.5 rounded-xl border shadow-lg backdrop-blur-md transition-all animate-in slide-in-from-top-2 ${
        isSuccess
          ? 'bg-[#0D1B2A]/90 border-[#10B981]/50 text-white'
          : isError
          ? 'bg-[#1F101A]/90 border-[#F43F5E]/50 text-white'
          : 'bg-[#141B35]/90 border-[#252F55] text-white'
      }`}
    >
      <div className="flex items-center space-x-2.5 min-w-0 pr-2">
        {isSuccess && <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />}
        {isError && <AlertCircle className="w-4 h-4 text-[#F43F5E] shrink-0" />}
        {!isSuccess && !isError && <Info className="w-4 h-4 text-[#38BDF8] shrink-0" />}
        <span className="text-xs font-semibold leading-tight truncate">{message}</span>
      </div>
      <button
        onClick={() => onDismiss(id)}
        className="p-1 text-[#A6B1D0] hover:text-white rounded-lg transition-colors shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((state) => state.ui.toasts);
  const handleDismiss = useCallback(
    (id: string) => {
      dispatch(removeToast(id));
    },
    [dispatch]
  );

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 z-50 flex flex-col space-y-2 pointer-events-none sm:w-full sm:max-w-sm">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onDismiss={handleDismiss}
        />
      ))}
    </div>
  );
}
