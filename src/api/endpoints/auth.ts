import { http } from '@/api/client';
import type {
  AuthResult,
  ForgotPasswordDto,
  GoogleAuthDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from '@/types';

export const authApi = {
  login: (body: LoginDto) => http.post<AuthResult>('/auth/login', body),
  register: (body: RegisterDto) => http.post<AuthResult>('/auth/register', body),
  google: (body: GoogleAuthDto) => http.post<AuthResult>('/auth/google', body),
  // Respuesta genérica. `resetToken` viene null con SMTP (viaja por email) o con valor
  // en desarrollo sin SMTP (respaldo para probar el flujo).
  forgotPassword: (body: ForgotPasswordDto) =>
    http.post<{ resetToken: string | null }>('/auth/forgot-password', body),
  resetPassword: (body: ResetPasswordDto) =>
    http.post<{ message?: string }>('/auth/reset-password', body),
  logout: () => http.post<unknown>('/auth/logout', {}),
};
