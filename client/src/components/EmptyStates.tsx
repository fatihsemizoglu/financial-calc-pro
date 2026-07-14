import { LucideIcon, SearchX, FileX, AlertCircle, Inbox, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'ghost';
  };
  children?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  children,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`}
      role="status"
      aria-label={title}
    >
      {/* Icon */}
      <div className="mb-6 p-4 rounded-full bg-slate-100 dark:bg-slate-800">
        <Icon className="h-12 w-12 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>

      {/* Description */}
      {description && (
        <p className="text-slate-600 dark:text-slate-400 max-w-md mb-6">{description}</p>
      )}

      {/* Action */}
      {action && (
        <Button
          onClick={action.onClick}
          variant={action.variant || 'default'}
          className="min-w-[160px]"
        >
          {action.label}
        </Button>
      )}

      {/* Custom content */}
      {children}
    </div>
  );
}

// Preset empty states

export function NoSearchResults({
  searchTerm,
  onReset,
}: {
  searchTerm: string;
  onReset: () => void;
}) {
  return (
    <EmptyState
      icon={SearchX}
      title="Sonuç bulunamadı"
      description={`"${searchTerm}" için sonuç bulunamadı. Farklı anahtar kelimeler deneyin.`}
      action={{
        label: 'Aramayı Temizle',
        onClick: onReset,
        variant: 'outline',
      }}
    />
  );
}

export function NoData({
  title = 'Veri bulunamadı',
  description,
  onAction,
}: {
  title?: string;
  description?: string;
  onAction?: () => void;
}) {
  return (
    <EmptyState
      icon={FileX}
      title={title}
      description={description || 'Henüz kayıt bulunmuyor.'}
      action={
        onAction
          ? {
              label: 'Yeni Ekle',
              onClick: onAction,
            }
          : undefined
      }
    />
  );
}

export function ErrorState({
  title = 'Bir hata oluştu',
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      icon={AlertCircle}
      title={title}
      description={description || 'Bir şeyler ters gitti. Lütfen tekrar deneyin.'}
      action={
        onRetry
          ? {
              label: 'Tekrar Dene',
              onClick: onRetry,
            }
          : undefined
      }
      className="text-red-600 dark:text-red-400"
    />
  );
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <EmptyState
      icon={WifiOff}
      title="İnternet bağlantısı yok"
      description="İnternet bağlantınızı kontrol edin ve tekrar deneyin."
      action={
        onRetry
          ? {
              label: 'Tekrar Dene',
              onClick: onRetry,
              variant: 'outline',
            }
          : undefined
      }
    />
  );
}

export function EmptyInbox() {
  return (
    <EmptyState
      icon={Inbox}
      title="Gelen kutunuz boş"
      description="Yeni bildirim geldiğinde burada görünecek."
    />
  );
}
