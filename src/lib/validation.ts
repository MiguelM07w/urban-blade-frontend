import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, 'Ingresa tu nombre'),
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  phone: z.string().optional(),
});
export type RegisterForm = z.infer<typeof registerSchema>;

export const forgotSchema = z.object({
  email: z.string().min(1, 'Ingresa tu correo').email('Correo inválido'),
});
export type ForgotForm = z.infer<typeof forgotSchema>;

export const resetSchema = z.object({
  token: z.string().min(1, 'Ingresa el código de tu correo'),
  newPassword: z.string().min(6, 'Mínimo 6 caracteres'),
});
export type ResetForm = z.infer<typeof resetSchema>;

export const profileSchema = z.object({
  name: z.string().min(2, 'Ingresa tu nombre'),
  phone: z.string().optional(),
});
export type ProfileForm = z.infer<typeof profileSchema>;
