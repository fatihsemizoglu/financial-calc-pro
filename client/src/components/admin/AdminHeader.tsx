import { Calculator, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function AdminHeader({ sidebarOpen, onToggleSidebar }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/95 px-3 py-2.5 shadow-sm backdrop-blur-sm lg:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleSidebar}
        className="h-10 w-10 hover:bg-sidebar-accent"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-gradient-to-br from-sidebar-primary to-sidebar-primary/60">
          <Calculator className="h-4 w-4 text-sidebar-primary-foreground" />
        </div>
        <span className="font-semibold text-sm">Yönetim Paneli</span>
      </div>
      <div className="w-10" />
    </header>
  );
}
