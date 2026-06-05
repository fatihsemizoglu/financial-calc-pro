import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { ReactNode, useEffect, useRef } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string[];
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/admin/giris');
    } else if (!isLoading && requiredRole && user && !requiredRole.includes(user.role)) {
      setLocation('/');
    }
  }, [isLoading, isAuthenticated, requiredRole, user, setLocation]);

  if (isLoading) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[400px]"
        role="status"
        aria-live="polite"
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-500 text-sm">Giriş kontrolü yapılıyor...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRole && user && !requiredRole.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Erişim Reddedildi</h1>
        <p className="text-gray-600">Bu sayfaya erişim yetkiniz bulunmuyor.</p>
      </div>
    );
  }

  return <>{children}</>;
}
