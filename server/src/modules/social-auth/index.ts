/**
 * Social Auth Module
 * Exports all social authentication components
 */
export { SocialAuthService, socialAuthService } from './services/social-auth.service.js';
export {
  googleStrategy,
  GoogleStrategy,
  type GoogleOAuthConfig,
  type GoogleTokenResponse,
  type GoogleUserInfo,
} from './strategies/google.strategy.js';
export {
  githubStrategy,
  GitHubStrategy,
  type GitHubOAuthConfig,
  type GitHubTokenResponse,
  type GitHubUserInfo,
} from './strategies/github.strategy.js';
export {
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback,
  getConnectedAccounts,
  disconnectSocialAccount,
} from './controllers/social-auth.controller.js';
export * from './types/social-auth.types.js';
export * from './dto/social-auth.dto.js';
