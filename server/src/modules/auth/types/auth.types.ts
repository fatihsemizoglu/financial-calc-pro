import { User, UserRole } from '../../../database/drizzle/schema/index.js';

export interface JwtPayload {
  sub: number;
  email: string;
  username: string;
  role: UserRole;
  type: 'access' | 'refresh';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  username: string;
  password: string;
}

export interface RefreshParams {
  refreshToken: string;
}

export interface AuthUser {
  id: User['id'];
  email: User['email'];
  username: User['username'];
  role: User['role'];
  provider: User['provider'];
  is_active: User['is_active'];
  email_verified: User['email_verified'];
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ScryptHash {
  hash: string;
  salt: string;
}
