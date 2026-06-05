import { z } from 'zod';
import { SocialProvider } from '../types/social-auth.types.js';

export const disconnectProviderSchema = z.object({
  provider: z.enum(['google', 'github'] as const),
});

export const linkedAccountsResponseSchema = z.object({
  accounts: z.object({
    google: z
      .object({
        provider: z.literal('google'),
        linked_at: z.string(),
      })
      .optional(),
    github: z
      .object({
        provider: z.literal('github'),
        linked_at: z.string(),
      })
      .optional(),
  }),
});

export type DisconnectProviderParams = z.infer<typeof disconnectProviderSchema>;
export type LinkedAccountsResponse = z.infer<typeof linkedAccountsResponseSchema>;
