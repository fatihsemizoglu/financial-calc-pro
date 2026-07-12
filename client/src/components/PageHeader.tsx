import { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  backHref?: string;
  className?: string;
}

/**
 * PageHeader component for page titles with optional actions
 *
 * @example
 * ```tsx
 * <PageHeader
 *   title="Blog Yazıları"
 *   description="Tüm blog yazılarınızı yönetin"
 *   icon={FileText}
 *   actionLabel="Yeni Yazı"
 *   onAction={() => navigate('/admin/blog/yeni')}
 * />
 * ```
 */
export function PageHeader({
  title,
  description,
  icon: Icon,
  actionLabel,
  onAction,
  actionVariant = 'default',
  backHref,
  className = '',
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8',
        className,
      )}
    >
      <div className="flex items-center gap-4">
        {backHref && (
          <a href={backHref}>
            <Button variant="ghost" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Geri
            </Button>
          </a>
        )}

        {Icon && (
          <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg shadow-violet-500/20">
            <Icon className="h-6 w-6 text-white" />
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {description && <p className="text-slate-500 mt-1">{description}</p>}
        </div>
      </div>

      {actionLabel && onAction && (
        <Button variant={actionVariant} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
