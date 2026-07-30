import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyResetCodeDto,
} from '@/types';

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: (result) => setSession(result),
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (dto: RegisterDto) => authApi.register(dto),
    onSuccess: (result) => setSession(result),
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (dto: ForgotPasswordDto) => authApi.forgotPassword(dto) });
}

export function useVerifyResetCode() {
  return useMutation({ mutationFn: (dto: VerifyResetCodeDto) => authApi.verifyResetCode(dto) });
}

export function useResetPassword() {
  return useMutation({ mutationFn: (dto: ResetPasswordDto) => authApi.resetPassword(dto) });
}

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } catch {
        // Ignore server errors on logout — we clear locally regardless.
      }
    },
    onSuccess: async () => {
      await clear();
      qc.clear();
    },
  });
}

/** Convenience selectors for the current session. */
export function useSession() {
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  return { user, status, isAuthenticated: status === 'authenticated' };
}
