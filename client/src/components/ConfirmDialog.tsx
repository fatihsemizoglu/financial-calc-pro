import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { LucideIcon } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
  icon?: LucideIcon;
  onConfirm: () => void;
}

/**
 * ConfirmDialog component for user confirmation actions
 *
 * @example
 * ```tsx
 * <ConfirmDialog
 *   open={isDialogOpen}
 *   onOpenChange={setIsDialogOpen}
 *   title="Silme İşlemi"
 *   description="Bu öğeyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
 *   confirmLabel="Sil"
 *   variant="destructive"
 *   icon={Trash2}
 *   onConfirm={handleDelete}
 * />
 * ```
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Onayla',
  cancelLabel = 'İptal',
  variant = 'default',
  icon: Icon,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-3">
            {Icon && (
              <div
                className={`p-2 rounded-lg ${
                  variant === 'destructive'
                    ? 'bg-red-100 text-red-600'
                    : 'bg-violet-100 text-violet-600'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
            )}
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={variant === 'destructive' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
