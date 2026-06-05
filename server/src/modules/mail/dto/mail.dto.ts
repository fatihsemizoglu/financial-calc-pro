import { z } from 'zod';

// Send email DTO schema
export const sendEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email()).min(1)]),
  subject: z.string().min(1).max(200),
  html: z.string().min(1),
  text: z.string().optional(),
});

// Welcome email DTO schema
export const sendWelcomeEmailSchema = z.object({
  email: z.string().email(),
  username: z.string().min(1).max(50),
  firstName: z.string().optional(),
});

// Password reset email DTO schema
export const sendPasswordResetEmailSchema = z.object({
  email: z.string().email(),
  resetToken: z.string().min(1),
});

// Password changed email DTO schema
export const sendPasswordChangedEmailSchema = z.object({
  email: z.string().email(),
  username: z.string().min(1).max(50),
});

// Newsletter confirmation DTO schema
export const sendNewsletterConfirmSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  confirmToken: z.string().min(1),
});

// Test email DTO schema
export const testEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(200),
});

// Export types
export type SendEmailDto = z.infer<typeof sendEmailSchema>;
export type SendWelcomeEmailDto = z.infer<typeof sendWelcomeEmailSchema>;
export type SendPasswordResetEmailDto = z.infer<typeof sendPasswordResetEmailSchema>;
export type SendPasswordChangedEmailDto = z.infer<typeof sendPasswordChangedEmailSchema>;
export type SendNewsletterConfirmDto = z.infer<typeof sendNewsletterConfirmSchema>;
export type TestEmailDto = z.infer<typeof testEmailSchema>;
