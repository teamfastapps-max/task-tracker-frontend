'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLogoutUserMutation } from '@/store/api/authApi';
import { useRecordLogoutLocationMutation } from '@/store/api/locationsApi';
import { logout } from '@/store/slices/authSlice';
import { showToast } from '@/store/slices/uiSlice';

/**
 * Shared logout hook used by DesktopSidebar and My Profile.
 * Records logout timestamp + GPS (if available) before revoking tokens.
 */
export function useAppLogout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { refreshToken } = useAppSelector((state) => state.auth);
  const [logoutApi] = useLogoutUserMutation();
  const [recordLogoutLocation] = useRecordLogoutLocationMutation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const performLogout = async (showSignedOutToast = false) => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const locationId =
        typeof window !== 'undefined'
          ? localStorage.getItem('tasktracker_location_id') || undefined
          : undefined;

      let coords: { latitude?: number; longitude?: number } = {};

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        coords = await new Promise<{ latitude?: number; longitude?: number }>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) =>
              resolve({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              }),
            () => resolve({}),
            { timeout: 4000, maximumAge: 120000 }
          );
        });
      }

      // Always record logout timestamp (and GPS if acquired) BEFORE revoking token
      try {
        await recordLogoutLocation({
          location_id: locationId,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }).unwrap();
      } catch {
        // Auth logout below also closes open location record as backup
      }

      if (typeof window !== 'undefined') {
        localStorage.removeItem('tasktracker_location_id');
      }

      try {
        if (refreshToken) {
          await logoutApi({ refresh_token: refreshToken }).unwrap();
        } else {
          dispatch(logout());
        }
      } catch {
        dispatch(logout());
      }

      if (showSignedOutToast) {
        dispatch(showToast({ message: 'Signed out successfully', type: 'info' }));
      }
      router.push('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { performLogout, isLoggingOut };
}
