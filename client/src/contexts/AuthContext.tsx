import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { auth, type UserData } from '@/lib/api';

interface User {
  id: string;
  username: string;
  email?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<any>;
  verify2FA: (tempToken: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const authCheckPromise = useRef<Promise<void> | null>(null);
  // Guard against concurrent login attempts (e.g. double-click on submit).
  const loginPromiseRef = useRef<Promise<unknown> | null>(null);

  const mapApiUser = useCallback((apiUser: UserData | null): User | null => {
    if (!apiUser) return null;
    return {
      id: apiUser.id,
      username: apiUser.username,
      email: apiUser.email,
      role: apiUser.role || 'admin',
    };
  }, []);

  const checkAuth = useCallback(async () => {
    if (authCheckPromise.current) {
      return authCheckPromise.current;
    }

    const checkPromise = (async () => {
      try {
        const sessionUser = await auth.getSession();

        if (sessionUser) {
          setUser(mapApiUser(sessionUser));
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
        authCheckPromise.current = null;
      }
    })();

    authCheckPromise.current = checkPromise;
    return checkPromise;
  }, [mapApiUser]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(
    async (username: string, password: string) => {
      // Reuse in-flight login to avoid race conditions on double submission.
      if (loginPromiseRef.current) {
        return loginPromiseRef.current;
      }

      setError(null);
      setIsLoading(true);

      const loginPromise = (async () => {
        try {
          const result = await auth.login(username, password);

          if (result.requires2FA) {
            return result;
          }

          if (result.user) {
            setUser(mapApiUser(result.user));
          }
          return result;
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Giriş başarısız';
          setError(message);
          throw err;
        } finally {
          setIsLoading(false);
          loginPromiseRef.current = null;
        }
      })();

      loginPromiseRef.current = loginPromise;
      return loginPromise;
    },
    [mapApiUser],
  );

  const verify2FA = useCallback(
    async (tempToken: string, code: string) => {
      setError(null);
      setIsLoading(true);

      try {
        const result = await auth.verify2FA(tempToken, code);

        if (result.user) {
          setUser(mapApiUser(result.user));
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : '2FA doğrulama başarısız';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [mapApiUser],
  );

  const logout = useCallback(async () => {
    try {
      await auth.logout();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    verify2FA,
    logout,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
