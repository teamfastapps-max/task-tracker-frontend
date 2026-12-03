import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserResponse, TokenResponse } from '@/types';

interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isInitialized: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: UserResponse; access_token: string; refresh_token: string }>
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      state.isAuthenticated = true;
      state.isInitialized = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tasktracker_access_token', action.payload.access_token);
        localStorage.setItem('tasktracker_refresh_token', action.payload.refresh_token);
        localStorage.setItem('tasktracker_user', JSON.stringify(action.payload.user));
      }
    },
    updateTokens: (
      state,
      action: PayloadAction<{ access_token: string; refresh_token: string }>
    ) => {
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tasktracker_access_token', action.payload.access_token);
        localStorage.setItem('tasktracker_refresh_token', action.payload.refresh_token);
      }
    },
    updateCurrentUser: (state, action: PayloadAction<UserResponse>) => {
      state.user = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tasktracker_user', JSON.stringify(action.payload));
      }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('tasktracker_access_token');
        localStorage.removeItem('tasktracker_refresh_token');
        localStorage.removeItem('tasktracker_user');
      }
    },
    initializeAuth: (state) => {
      if (typeof window !== 'undefined') {
        const accessToken = localStorage.getItem('tasktracker_access_token');
        const refreshToken = localStorage.getItem('tasktracker_refresh_token');
        const userStr = localStorage.getItem('tasktracker_user');

        if (accessToken && refreshToken) {
          state.accessToken = accessToken;
          state.refreshToken = refreshToken;
          state.isAuthenticated = true;
          if (userStr) {
            try {
              state.user = JSON.parse(userStr);
            } catch {
              state.user = null;
            }
          }
        }
      }
      state.isInitialized = true;
    },
  },
});

export const { setCredentials, updateTokens, updateCurrentUser, logout, initializeAuth } = authSlice.actions;
export default authSlice.reducer;
