'use client';

import { useState } from 'react';
import { MapPin, ShieldCheck, XCircle, Loader2 } from 'lucide-react';

interface Props {
  onAllow: (coords: { latitude: number; longitude: number; address?: string }) => void;
  onDeny: () => void;
  isSubmitting?: boolean;
}

export function LocationPermissionModal({ onAllow, onDeny, isSubmitting = false }: Props) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const busy = locating || isSubmitting;

  const handleAllow = () => {
    if (busy) return;
    setLocating(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Your browser does not support location access.');
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onAllow({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location permission denied. You will be signed out.');
          setTimeout(() => onDeny(), 1500);
        } else {
          setError('Could not get location. Please try again.');
        }
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    /* Full-screen overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080B1A]/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#141B35] border border-[#252F55] rounded-3xl p-7 shadow-[0_0_60px_rgba(85,40,245,0.25)] flex flex-col items-center text-center">

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#5528F5] to-[#8247FF] flex items-center justify-center mb-5 shadow-lg shadow-[#5528F5]/30">
          <MapPin className="w-8 h-8 text-white" />
        </div>

        {/* Title */}
        <h2 className="text-lg font-bold text-white mb-2 tracking-tight">
          Allow Location Access
        </h2>
        <p className="text-xs text-[#A6B1D0] leading-relaxed mb-6">
          TaskTracker needs your location to record your login and logout coordinates
          for security purposes. Denying will sign you out automatically.
        </p>

        {/* Error */}
        {error && (
          <div className="w-full mb-4 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleAllow}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] hover:from-[#6535FF] hover:to-[#8752FF] text-white text-sm font-bold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-[#5528F5]/30"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {isSubmitting ? 'Signing in...' : locating ? 'Getting location...' : 'Allow & Continue'}
          </button>

          <button
            onClick={onDeny}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-transparent border border-[#F43F5E]/40 hover:border-[#F43F5E] text-[#F43F5E] text-sm font-bold transition-all duration-200 disabled:opacity-60"
          >
            <XCircle className="w-4 h-4" />
            Deny &amp; Sign Out
          </button>
        </div>

        <p className="text-[10px] text-[#64748B] mt-5 leading-relaxed">
          Your coordinates are stored securely and used only for login audit logs.
        </p>
      </div>
    </div>
  );
}
