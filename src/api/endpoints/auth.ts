import { http } from '@/api/client';
import type {
  AuthResult,
  ForgotPasswordDto,
  GoogleAuthDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyResetCodeDto,
} from '@/types';

export const authApi = {
  login: (body: LoginDto) => http.post<AuthResult>('/auth/login', body),
  register: (body: RegisterDto) => http.post<AuthResult>('/auth/register', body),
  google: (body: GoogleAuthDto) => http.post<AuthResult>('/auth/google', body),
  // Respuesta genérica (no revela si el email existe). `resetCode` (6 dígitos, el
  // flujo nuevo) y `resetToken` (JWT, compatibilidad) vienen `null` con SMTP
  // configurado (viajan por correo), o con valor en desarrollo sin SMTP — respaldo
  // para poder probar el flujo sin bandeja de entrada.
  forgotPassword: (body: ForgotPasswordDto) =>
    http.post<{ resetToken: string | null; resetCode: string | null }>('/auth/forgot-password', body),
  // Paso 2: valida el código de 6 dígitos SIN consumirlo (sigue vivo para el paso 3).
  verifyResetCode: (body: VerifyResetCodeDto) => http.post<{ valid: boolean }>('/auth/verify-reset-code', body),
  resetPassword: (body: ResetPasswordDto) =>
    http.post<{ message?: string }>('/auth/reset-password', body),
  logout: () => http.post<unknown>('/auth/logout', {}),
};
