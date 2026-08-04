import { useState, memo } from 'react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { AdminSidebar } from './admin/AdminSidebar';
import { AdminHeader } from './admin/AdminHeader';
import { AdminBreadcrumb } from './admin/AdminBreadcrumb';
import { ErrorBoundary } from './ErrorBoundary';

interface AdminLayoutProps {
  children: React.ReactNode;
}

function AdminContent({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/logout', {});
    },
    onSuccess: () => {
      toast({
        title: 'Çıkış Yapıldı',
        description: 'Başarıyla çıkış yaptınız.',
      });
      setLocation('/admin/giris');
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-gradient-to-br from-background to-muted/20 lg:flex-row">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg"
      >
        Ana içeriğe atla
      </a>
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page Content */}
        <main
          id="admin-main-content"
          className="flex-1 overflow-x-hidden overflow-y-auto"
          role="main"
        >
          <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <AdminBreadcrumb />

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

const AdminLayoutInner = ({ children }: AdminLayoutProps) => {
  const handleReload = () => {
    // Guard against rapid repeated reloads to avoid reload storms
    const key = 'reload_guard_adminlayout';
    const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');

    if (reloadCount < 3) {
      sessionStorage.setItem(key + '_count', String(reloadCount + 1));
      window.location.reload();
    } else {
      // Too many reloads, clear the counter and show error
      console.error('Too many reload attempts, stopping reload cycle');
      sessionStorage.removeItem(key + '_count');
    }
  };

  return (
    <ErrorBoundary
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-4">Bir Hata Oluştu</h1>
            <p className="text-slate-600 mb-4">Sayfa yüklenirken bir sorun oluştu.</p>
            <Button onClick={handleReload}>Sayfayı Yenile</Button>
          </div>
        </div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </ErrorBoundary>
  );
};

export const AdminLayout = memo(AdminLayoutInner);
