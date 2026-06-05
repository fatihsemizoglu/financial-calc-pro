/**
 * GitHub OAuth2 Strategy
 * Implements GitHub OAuth2 flow without passport strategy dependencies
 */
import type { SocialProfile } from '../types/social-auth.types.js';
import { logger } from '../../../shared/utils/logger.js';

export interface GitHubOAuthConfig {
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
}

export interface GitHubTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}

export interface GitHubUserInfo {
  id: number;
  login: string;
  email: string | null;
  name: string | null;
  avatar_url: string;
  html_url: string;
}

export interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
  visibility: string | null;
}

export class GitHubStrategy {
  private config: GitHubOAuthConfig;

  constructor() {
    this.config = {
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      callbackUrl:
        process.env.GITHUB_CALLBACK_URL ||
        'https://financialcalcpro.vercel.app/auth/github/callback',
    };
  }

  /**
   * Generate authorization URL for GitHub OAuth
   */
  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.callbackUrl,
      response_type: 'code',
      scope: 'user:email read:user',
      state,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<GitHubTokenResponse> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('GitHub token exchange failed', { error });
      throw new Error('Failed to exchange code for token');
    }

    return response.json() as Promise<GitHubTokenResponse>;
  }

  /**
   * Get user info from GitHub
   */
  async getUserInfo(accessToken: string): Promise<GitHubUserInfo> {
    const response = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user info from GitHub');
    }

    return response.json() as Promise<GitHubUserInfo>;
  }

  /**
   * Get user emails from GitHub
   */
  async getUserEmails(accessToken: string): Promise<GitHubEmail[]> {
    const response = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user emails from GitHub');
    }

    return response.json() as Promise<GitHubEmail[]>;
  }

  /**
   * Verify and get user profile from GitHub
   */
  async verify(code: string): Promise<SocialProfile> {
    const tokenResponse = await this.exchangeCodeForToken(code);
    const userInfo = await this.getUserInfo(tokenResponse.access_token);

    // Try to get primary email
    let email = userInfo.email;
    if (!email) {
      const emails = await this.getUserEmails(tokenResponse.access_token);
      const primaryEmail = emails.find((e) => e.primary && e.verified);
      email = primaryEmail?.email || `${userInfo.login}@github.local`;
    }

    const profile: SocialProfile = {
      id: String(userInfo.id),
      email,
      displayName: userInfo.name || userInfo.login,
      firstName: userInfo.name?.split(' ')[0] || undefined,
      lastName: userInfo.name?.split(' ').slice(1).join(' ') || undefined,
      avatar: userInfo.avatar_url,
      provider: 'github',
    };

    return profile;
  }
}

export const githubStrategy = new GitHubStrategy();
