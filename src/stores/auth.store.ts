import { create } from 'zustand';
import type { AuthResult, AuthUser } from '@/types';
import {
  clearSession,
  loadTokens,
  loadUser,
  saveTokens,
  saveUser,
} from '@/lib/secureStore';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;

  /** Read persisted session on app launch. */
  hydrate: () => Promise<void>;
  /** Persist a full session after login/register. */
  setSession: (result: AuthResult) => Promise<void>;
  /** Update only tokens (used by the silent-refresh flow). */
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => Promise<void>;
  /** Patch the cached user (e.g. after editing the profile). */
  patchUser: (patch: Partial<AuthUser>) => Promise<void>;
  /** Clear everything and go to unauthenticated (logout / refresh failure). */
  clear: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  accessToken: null,
  refreshToken: null,

  hydrate: async () => {
    const [tokens, user] = await Promise.all([loadTokens(), loadUser()]);
    if (tokens && user) {
      set({
        status: 'authenticated',
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } else {
      set({ status: 'unauthenticated', user: null, accessToken: null, refreshToken: null });
    }
  },

  setSession: async (result) => {
    await Promise.all([
      saveTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken }),
      saveUser(result.user),
    ]);
    set({
      status: 'authenticated',
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  },

  setTokens: async ({ accessToken, refreshToken }) => {
    await saveTokens({ accessToken, refreshToken });
    set({ accessToken, refreshToken });
  },

  patchUser: async (patch) => {
    const current = get().user;
    if (!current) return;
    const next = { ...current, ...patch };
    await saveUser(next);
    set({ user: next });
  },

  clear: async () => {
    await clearSession();
    set({ status: 'unauthenticated', user: null, accessToken: null, refreshToken: null });
  },
}));

// Non-hook accessors for use inside the axios layer (no React context there).
export const authState = {
  getAccessToken: () => useAuthStore.getState().accessToken,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  setTokens: (t: { accessToken: string; refreshToken: string }) =>
    useAuthStore.getState().setTokens(t),
  clear: () => useAuthStore.getState().clear(),
};
