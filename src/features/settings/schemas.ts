import { z } from 'zod';

export const accountSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  preferredLanguage: z.enum(['ar', 'en']),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(8)
      .max(64)
      .regex(/[a-zA-Z]/)
      .regex(/[0-9]/),
    confirmPassword: z.string().min(1),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwordMismatch',
  });

export type AccountFormValues = z.infer<typeof accountSchema>;
export type PasswordFormValues = z.infer<typeof passwordSchema>;
