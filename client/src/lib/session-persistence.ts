/**
 * Session Persistence and Recovery System
 *
 * Provides comprehensive session management that survives:
 * - Hot reloads and development updates
 * - Page refreshes and browser restarts
 * - Network interruptions
 * - Application crashes
 */

// User interface definition (duplicated from AuthContext for independence)
interface User {
  id: string;
  username: string;
  role: string;
}

// Types for session data
export interface SessionData {
  user: User | null;
  expiresAt: number;
  lastActivity: number;
  sessionId: string;
  deviceInfo?: {
    userAgent: string;
    screenResolution: string;
    timezone: string;
  };
}

export interface AuthTokens {
  accessToken?: string;
  refreshToken?: string;
  csrfToken?: string;
}

export interface SessionConfig {
  maxAge: number; // Maximum session age in milliseconds
  activityTimeout: number; // Inactivity timeout in milliseconds
  enableEncryption: boolean;
  enableDeviceTracking: boolean;
  enableAutoCleanup: boolean;
}

const DEFAULT_CONFIG: SessionConfig = {
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  activityTimeout: 1000 * 60 * 30, // 30 minutes
  enableEncryption: false, // Using SimpleEncryption (base64) for compatibility
  enableDeviceTracking: true,
  enableAutoCleanup: true,
};

// Storage keys
const STORAGE_KEYS = {
  SESSION_DATA: 'fc_session_data',
  AUTH_TOKENS: 'fc_auth_tokens',
  SESSION_STATE: 'fc_session_state',
  DEVICE_INFO: 'fc_device_info',
  LAST_ACTIVITY: 'fc_last_activity',
};

// Session data is stored as plain JSON in localStorage.
// Security is provided by httpOnly cookies on the backend.
// Client-side storage is only used for UX convenience (session recovery).

class SimpleEncryption {
  static encrypt(data: string): string {
    return btoa(unescape(encodeURIComponent(data)));
  }

  static decrypt(data: string): string {
    try {
      return decodeURIComponent(escape(atob(data)));
    } catch {
      return data;
    }
  }
}

/**
 * Session Manager for handling authentication persistence
 */
export class SessionManager {
  private config: SessionConfig;
  private activityTimer?: NodeJS.Timeout;
  private cleanupTimer?: NodeJS.Timeout;
  private boundActivityHandler: () => void;
  private boundVisibilityHandler: () => void;
  private boundFocusHandler: () => void;

  // SSR compatibility helper
  private isLocalStorageAvailable(): boolean {
    try {
      return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
    } catch {
      return false;
    }
  }

  constructor(config: Partial<SessionConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.boundActivityHandler = () => this.scheduleActivityUpdate();
    this.boundVisibilityHandler = () => {
      if (typeof document !== 'undefined' && !document.hidden) this.scheduleActivityUpdate();
    };
    this.boundFocusHandler = () => this.scheduleActivityUpdate();
    this.setupEventListeners();
    this.scheduleCleanup();
  }

  /**
   * Persist authentication data
   * Note: Only stores user data for session recovery. Tokens are handled via httpOnly cookies.
   */
  async persistAuth(authData: {
    user: User;
    tokens?: AuthTokens;
    sessionId?: string;
  }): Promise<void> {
    if (!this.isLocalStorageAvailable()) {
      console.warn('⚠️ localStorage not available, skipping session persistence');
      return;
    }

    try {
      const sessionData: SessionData = {
        user: authData.user,
        expiresAt: Date.now() + this.config.maxAge,
        lastActivity: Date.now(),
        sessionId: authData.sessionId || this.generateSessionId(),
        deviceInfo: this.config.enableDeviceTracking ? this.getDeviceInfo() : undefined,
      };

      const serialized = JSON.stringify(sessionData);
      const encrypted = SimpleEncryption.encrypt(serialized);

      localStorage.setItem(STORAGE_KEYS.SESSION_DATA, encrypted);
      localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, Date.now().toString());

      const sessionState = {
        isAuthenticated: true,
        sessionId: sessionData.sessionId,
        lastActivity: sessionData.lastActivity,
        expiresAt: sessionData.expiresAt,
      };
      localStorage.setItem(STORAGE_KEYS.SESSION_STATE, JSON.stringify(sessionState));

      console.log('🔐 Session persisted successfully');
    } catch (error) {
      console.error('❌ Failed to persist session:', error);
      throw new Error('Failed to persist authentication data');
    }
  }

  /**
   * Restore authentication data
   */
  async restoreAuth(): Promise<{
    user: User | null;
    isValid: boolean;
    error?: string;
  }> {
    if (!this.isLocalStorageAvailable()) {
      return { user: null, isValid: false, error: 'localStorage not available' };
    }

    try {
      const sessionStateStr = localStorage.getItem(STORAGE_KEYS.SESSION_STATE);
      if (!sessionStateStr) {
        return { user: null, isValid: false, error: 'No session state found' };
      }

      const sessionState = JSON.parse(sessionStateStr);

      if (Date.now() > sessionState.expiresAt) {
        await this.clearAuth();
        return { user: null, isValid: false, error: 'Session expired' };
      }

      const lastActivity = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY) || '0');
      if (Date.now() - lastActivity > this.config.activityTimeout) {
        await this.clearAuth();
        return { user: null, isValid: false, error: 'Session inactive' };
      }

      const sessionDataStr = localStorage.getItem(STORAGE_KEYS.SESSION_DATA);
      if (!sessionDataStr) {
        return { user: null, isValid: false, error: 'No session data found' };
      }

      const decrypted = SimpleEncryption.decrypt(sessionDataStr);
      const sessionData: SessionData = JSON.parse(decrypted);

      await this.updateActivity();

      console.log('✅ Session restored successfully');
      return {
        user: sessionData.user,
        isValid: true,
      };
    } catch (error) {
      console.error('❌ Failed to restore session:', error);
      await this.clearAuth();
      return { user: null, isValid: false, error: 'Failed to restore session' };
    }
  }

  /**
   * Update last activity timestamp
   */
  async updateActivity(): Promise<void> {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, now.toString());

    // Also update in session data
    try {
      const sessionDataStr = localStorage.getItem(STORAGE_KEYS.SESSION_DATA);
      if (sessionDataStr) {
        let decrypted: string;
        try {
          // Try plain JSON first
          JSON.parse(sessionDataStr);
          decrypted = sessionDataStr;
        } catch {
          // Try as encrypted (base64)
          try {
            decrypted = SimpleEncryption.decrypt(sessionDataStr);
          } catch {
            // Invalid data, skip update
            return;
          }
        }

        const sessionData: SessionData = JSON.parse(decrypted);
        sessionData.lastActivity = now;

        const serialized = JSON.stringify(sessionData);
        const encrypted = SimpleEncryption.encrypt(serialized);

        localStorage.setItem(STORAGE_KEYS.SESSION_DATA, encrypted);
      }
    } catch (error) {
      // Silently fail - not critical
    }
  }

  /**
   * Clear all authentication data
   */
  async clearAuth(): Promise<void> {
    try {
      // SSR compatibility check
      if (!this.isLocalStorageAvailable()) {
        return;
      }

      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
      });

      // Clear session storage as well
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.clear();
      }
    } catch (error) {
      // Silent fail for clear auth
    }
  }

  /**
   * Check if session is valid and active
   */
  async isSessionValid(): Promise<boolean> {
    // SSR compatibility check
    if (!this.isLocalStorageAvailable()) {
      return false;
    }

    const sessionStateStr = localStorage.getItem(STORAGE_KEYS.SESSION_STATE);
    if (!sessionStateStr) return false;

    try {
      const sessionState = JSON.parse(sessionStateStr);

      // Check expiration
      if (Date.now() > sessionState.expiresAt) return false;

      // Check activity timeout
      const lastActivity = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY) || '0');
      if (Date.now() - lastActivity > this.config.activityTimeout) return false;

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get session information
   */
  async getSessionInfo(): Promise<{
    isValid: boolean;
    user: User | null;
    expiresAt: number | null;
    lastActivity: number | null;
    timeRemaining: number;
  }> {
    // SSR compatibility check
    if (!this.isLocalStorageAvailable()) {
      return {
        isValid: false,
        user: null,
        expiresAt: null,
        lastActivity: null,
        timeRemaining: 0,
      };
    }

    const sessionStateStr = localStorage.getItem(STORAGE_KEYS.SESSION_STATE);

    if (!sessionStateStr) {
      return {
        isValid: false,
        user: null,
        expiresAt: null,
        lastActivity: null,
        timeRemaining: 0,
      };
    }

    try {
      const sessionState = JSON.parse(sessionStateStr);
      const lastActivity = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY) || '0');
      const timeRemaining = Math.max(0, sessionState.expiresAt - Date.now());

      return {
        isValid: await this.isSessionValid(),
        user: null, // User data is in session data
        expiresAt: sessionState.expiresAt,
        lastActivity,
        timeRemaining,
      };
    } catch {
      return {
        isValid: false,
        user: null,
        expiresAt: null,
        lastActivity: null,
        timeRemaining: 0,
      };
    }
  }

  /**
   * Set up event listeners for activity tracking
   */
  private setupEventListeners(): void {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

    events.forEach((event) => {
      document.addEventListener(event, this.boundActivityHandler, { passive: true });
    });

    document.addEventListener('visibilitychange', this.boundVisibilityHandler);
    window.addEventListener('focus', this.boundFocusHandler);
  }

  /**
   * Schedule activity update (debounced)
   */
  private scheduleActivityUpdate(): void {
    if (this.activityTimer) {
      clearTimeout(this.activityTimer);
    }

    this.activityTimer = setTimeout(() => {
      this.updateActivity();
    }, 1000); // Debounce for 1 second
  }

  /**
   * Schedule periodic cleanup
   */
  private scheduleCleanup(): void {
    if (!this.config.enableAutoCleanup) return;

    this.cleanupTimer = setInterval(
      () => {
        this.performCleanup();
      },
      1000 * 60 * 10,
    ); // Every 10 minutes
  }

  /**
   * Perform cleanup of expired sessions
   */
  private async performCleanup(): Promise<void> {
    try {
      if (await this.isSessionValid()) return;

      const sessions = this.getAllSessions();
      const now = Date.now();

      for (const session of sessions) {
        if (now > session.expiresAt) {
          this.removeSession(session.sessionId);
        }
      }
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
    }
  }

  /**
   * Get device information
   */
  private getDeviceInfo() {
    // SSR compatibility check
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return {
        userAgent: 'unknown',
        screenResolution: 'unknown',
        timezone: 'unknown',
      };
    }

    return {
      userAgent: navigator.userAgent,
      screenResolution:
        typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : 'unknown',
      timezone:
        typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'unknown',
    };
  }

  /**
   * Generate unique session ID using crypto API
   */
  private generateSessionId(): string {
    const randomBytes = new Uint8Array(9);
    crypto.getRandomValues(randomBytes);
    const randomString = Array.from(randomBytes, (b) => b.toString(36).padStart(2, '0'))
      .join('')
      .slice(0, 9);
    return `${Date.now()}-${randomString}`;
  }

  /**
   * Get all stored sessions (for cleanup)
   */
  private getAllSessions(): SessionData[] {
    // In a real implementation, this would scan IndexedDB or storage
    return [];
  }

  /**
   * Remove specific session
   */
  private removeSession(sessionId: string): void {
    // Implementation for removing specific session
    console.log(`🗑️ Removing expired session: ${sessionId}`);
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.activityTimer) {
      clearTimeout(this.activityTimer);
    }
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach((event) => {
      document.removeEventListener(event, this.boundActivityHandler);
    });
    document.removeEventListener('visibilitychange', this.boundVisibilityHandler);
    window.removeEventListener('focus', this.boundFocusHandler);
  }
}

// Export singleton instance
export const sessionManager = new SessionManager();
