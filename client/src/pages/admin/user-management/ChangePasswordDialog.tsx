import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { KeyRound, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { User } from '@shared/schema';

export type ChangePasswordMode = 'self' | 'adminReset';

interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: ChangePasswordMode;
  targetUser?: User | null;
  onSuccess?: () => void;
}

interface PasswordFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const EMPTY_FORM: PasswordFormState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export function ChangePasswordDialog({
  open,
  onOpenChange,
  mode,
  targetUser,
  onSuccess,
}: ChangePasswordDialogProps) {
  const { toast } = useToast();
  const [form, setForm] = useState<PasswordFormState>(EMPTY_FORM);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!open) {
      setForm(EMPTY_FORM);
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    }
  }, [open]);

  const changePasswordMutation = useMutation({
    mutationFn: async (payload: { currentPassword: string; newPassword: string }) => {
      return apiRequest('POST', '/api/auth/change-password', payload);
    },
    onSuccess: () => {
      toast({
        title: 'Şifre güncellendi',
        description: 'Şifreniz başarıyla değiştirildi.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Şifre güncellenemedi',
        variant: 'destructive',
      });
    },
  });

  const resetUserPasswordMutation = useMutation({
    mutationFn: async ({ id, newPassword }: { id: string; newPassword: string }) => {
      return apiRequest('POST', `/api/admin/users/${id}/reset-password`, { newPassword });
    },
    onSuccess: () => {
      toast({
        title: 'Şifre sıfırlandı',
        description: targetUser
          ? `${targetUser.username} kullanıcısının şifresi güncellendi.`
          : 'Kullanıcı şifresi güncellendi.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Şifre sıfırlanamadı',
        variant: 'destructive',
      });
    },
  });

  const isPending =
    changePasswordMutation.isPending || resetUserPasswordMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.newPassword.length < 6) {
      toast({
        title: 'Hata',
        description: 'Yeni şifre en az 6 karakter olmalıdır',
        variant: 'destructive',
      });
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast({
        title: 'Hata',
        description: 'Yeni şifre ve onay eşleşmiyor',
        variant: 'destructive',
      });
      return;
    }

    if (mode === 'self') {
      if (!form.currentPassword) {
        toast({
          title: 'Hata',
          description: 'Mevcut şifrenizi girin',
          variant: 'destructive',
        });
        return;
      }
      if (form.currentPassword === form.newPassword) {
        toast({
          title: 'Hata',
          description: 'Yeni şifre mevcut şifreden farklı olmalıdır',
          variant: 'destructive',
        });
        return;
      }
      changePasswordMutation.mutate({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      return;
    }

    if (mode === 'adminReset') {
      if (!targetUser) return;
      resetUserPasswordMutation.mutate({
        id: targetUser.id,
        newPassword: form.newPassword,
      });
    }
  };

  const title =
    mode === 'self'
      ? 'Şifremi Değiştir'
      : targetUser
        ? `${targetUser.username} - Şifre Sıfırla`
        : 'Kullanıcı Şifresi Sıfırla';

  const description =
    mode === 'self'
      ? 'Hesabınızın şifresini güncelleyin. Mevcut şifrenizi girmeniz gerekir.'
      : 'Kullanıcının şifresini sıfırlayın. Yeni şifreyi kullanıcıyla güvenli bir şekilde paylaşın.';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-violet-600" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'self' && (
            <div>
              <Label htmlFor="currentPassword">Mevcut Şifre</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrent ? 'text' : 'password'}
                  value={form.currentPassword}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, currentPassword: e.target.value }))
                  }
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                  aria-label={showCurrent ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showCurrent ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="newPassword">Yeni Şifre</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNew ? 'text' : 'password'}
                value={form.newPassword}
                onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                aria-label={showNew ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">En az 6 karakter</p>
          </div>

          <div>
            <Label htmlFor="confirmPassword">Yeni Şifre (Tekrar)</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((f) => ({ ...f, confirmPassword: e.target.value }))
                }
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                aria-label={showConfirm ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {mode === 'adminReset' && targetUser && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <ShieldCheck className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <strong>{targetUser.username}</strong> kullanıcısının şifresi
                sıfırlanacak. Bu işlem geri alınamaz.
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              İptal
            </Button>
            <Button
              type="submit"
              className="bg-violet-600 hover:bg-violet-700 text-white"
              disabled={isPending}
            >
              {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {mode === 'self' ? 'Şifreyi Güncelle' : 'Şifreyi Sıfırla'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
