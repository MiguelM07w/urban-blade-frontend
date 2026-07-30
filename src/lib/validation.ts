import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});
export type LoginForm = z.infer<typeof loginSchema>;

// El backend valida el teléfono con @IsPhoneNumber (formato internacional con "+"
// y código de país, ej. +52 55 1234 5678) — sin eso, rechaza con 400. El código de
// país queda fijo en el formulario (+52); el usuario solo escribe sus 10 dígitos.
export const PHONE_DEFAULT_PREFIX = '+52';
const PHONE_LOCAL_REGEX = /^\d{10}$/;

/** Quita el +52 (si ya lo trae, p. ej. un teléfono guardado) y deja solo los 10 dígitos
 * locales, para precargar el campo de teléfono con prefijo fijo. */
export function localPhoneDigits(phone?: string): string {
  return (phone ?? '').replace(/^\+52\s*/, '').replace(/\D/g, '').slice(0, 10);
}

export const registerSchema = z.object({
  name: z.string().min(2, 'Ingresa tu nombre'),
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  phone: z
    .string()
    .optional()
    .refine((v) => !v || PHONE_LOCAL_REGEX.test(v), { message: 'Ingresa tu número a 10 dígitos' }),
});
export type RegisterForm = z.infer<typeof registerSchema>;

export const forgotSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
});
export type ForgotForm = z.infer<typeof forgotSchema>;

// Flujo de recuperación de 3 pasos: (1) forgot-password con solo el email,
// (2) verify-reset-code con email + código de 6 dígitos, (3) reset-password con
// solo la nueva contraseña (email/code ya verificados, viajan como estado oculto).

export const verifyCodeSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  code: z.string().regex(/^\d{6}$/, 'El código tiene 6 dígitos'),
});
export type VerifyCodeForm = z.infer<typeof verifyCodeSchema>;

// `token` es solo para el flujo antiguo por deep link (compatibilidad); `email`/`code`
// llegan ya verificados del paso 2 y no se muestran en esta pantalla, pero se validan
// igual por si acaso. Confirmar contraseña se pide explícito en el paso 3.
export const resetSchema = z
  .object({
    token: z.string().optional(),
    email: z.string().optional(),
    code: z.string().optional(),
    newPassword: z.string().min(6, 'Mínimo 6 caracteres'),
    confirmPassword: z.string().min(6, 'Mínimo 6 caracteres'),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({ path: ['confirmPassword'], code: z.ZodIssueCode.custom, message: 'Las contraseñas no coinciden' });
    }
    if (data.token) return;
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      ctx.addIssue({ path: ['email'], code: z.ZodIssueCode.custom, message: 'Correo inválido' });
    }
    if (!data.code || !/^\d{6}$/.test(data.code)) {
      ctx.addIssue({ path: ['code'], code: z.ZodIssueCode.custom, message: 'El código tiene 6 dígitos' });
    }
  });
export type ResetForm = z.infer<typeof resetSchema>;

export const profileSchema = z.object({
  name: z.string().min(2, 'Ingresa tu nombre'),
  // Igual que en registro: el campo solo guarda los 10 dígitos locales, el +52 es fijo.
  phone: z
    .string()
    .optional()
    .refine((v) => !v || PHONE_LOCAL_REGEX.test(v), { message: 'Ingresa tu número a 10 dígitos' }),
});
export type ProfileForm = z.infer<typeof profileSchema>;
