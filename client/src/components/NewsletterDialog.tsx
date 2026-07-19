import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Mail,
  Send,
  Loader2,
  CheckCircle2,
  PartyPopper,
  Info,
  Newspaper,
  CalendarDays,
  Calculator,
  Shield,
} from 'lucide-react';

const PERKS = [
  { icon: Newspaper, label: 'Günlük mevzuat özeti' },
  { icon: CalendarDays, label: 'Vergi takvimi hatırlatması' },
  { icon: Calculator, label: 'Yeni hesaplama araçları' },
  { icon: Shield, label: 'KVKK uyumlu, istediğinde çıkış' },
];

interface NewsletterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source?: string;
}

export function NewsletterDialog({ open, onOpenChange, source }: NewsletterDialogProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'exists'>('idle');
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: source || 'blog' }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.alreadySubscribed) {
          toast({
            title: 'Zaten Abonesiniz!',
            description: data.message || 'Bu e-posta adresi zaten bültene abone.',
            duration: 5000,
          });
          setStatus('exists');
        } else {
          toast({
            title: 'Başarılı!',
            description: data.message || 'Bültene başarıyla abone oldunuz.',
            duration: 3000,
          });
          setStatus('success');
        }
        setEmail('');
      } else {
        toast({
          title: 'Hata',
          description: data.error || data.message || 'Bir hata oluştu',
          variant: 'destructive',
          duration: 3000,
        });
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setStatus('idle');
      setEmail('');
    }, 200);
  };

  const isSubscribed = status === 'success' || status === 'exists';

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[480px] p-0 gap-0 overflow-hidden rounded-2xl">
        {isSubscribed ? (
          <div className="p-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-teal-100">
              {status === 'exists' ? (
                <Info className="h-8 w-8 text-emerald-600" />
              ) : (
                <PartyPopper className="h-8 w-8 text-emerald-600" />
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {status === 'exists' ? 'Zaten Abonesiniz!' : 'Tebrikler!'}
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              {status === 'exists'
                ? 'Bu e-posta adresi bültene kayıtlı. Güncellemeler size ulaşmaya devam edecek.'
                : 'Bültene başarıyla abone oldunuz. Her sabah güncel mevzuat özeti e-postanızda.'}
            </p>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-semibold text-sm hover:from-emerald-500 hover:to-teal-400 transition-all shadow-lg"
            >
              Tamam
            </button>
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 px-6 py-7 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg">
                <Mail className="h-7 w-7 text-white" />
              </div>
              <DialogHeader className="p-0">
                <DialogTitle className="text-xl font-bold text-white text-center">
                  Günlük Mevzuat Bülteni
                </DialogTitle>
                <DialogDescription className="text-blue-100 text-sm mt-1">
                  Türkiye'nin en güncel finans ve vergi bilgileri, her sabah e-postanızda
                </DialogDescription>
              </DialogHeader>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresinizi yazın..."
                  required
                  disabled={status === 'loading'}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-100 text-gray-800 text-base placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-all disabled:bg-gray-100"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-base transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Abone Ol
                  </>
                )}
              </button>

              {status === 'error' && (
                <p className="text-sm text-red-600 text-center">
                  Bir hata oluştu. Lütfen tekrar deneyin.
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                {PERKS.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[11px] font-medium leading-tight text-gray-700">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Ücretsiz</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Her sabah e-postanızda</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>İstediğiniz an çıkabilirsiniz</span>
                </div>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
