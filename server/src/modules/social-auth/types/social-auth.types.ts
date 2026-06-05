import { AuthProvider } from '../../../database/drizzle/schema/index.js';

export type SocialProvider = Extract<AuthProvider, 'google' | 'github'>;

export interface SocialProfile {
  id: string;
  email: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  provider: SocialProvider;
}

export interface SocialAuthResult {
  user: SocialAuthUser;
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
}

export interface SocialAuthUser {
  id: number;
  email: string;
  username: string;
  role: string;
  provider: SocialProvider;
  is_active: boolean;
  email_verified: boolean;
  avatar?: string;
}

export interface LinkedAccount {
  provider: SocialProvider;
  provider_id: string;
  linked_at: Date;
}

export interface ConnectedAccounts {
  google?: LinkedAccount;
  github?: LinkedAccount;
}
