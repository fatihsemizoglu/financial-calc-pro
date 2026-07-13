import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Mail, Send, CheckCircle2, Loader2 } from 'lucide-react';

export function HomeNewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const { toast } = useToast();

  useEffect(() => {
    if (status === 'success') {
      toast({
        title: 'Başarılı!',
        description: 'Bültene başarıyla abone oldunuz.',
        variant: 'default',
        duration: 3000,
      });
      setTimeout(() => setStatus('idle'), 3000);
    } else if (status === 'error') {
      toast({
        title: 'Hata',
        description: 'Bir hata oluştu. Lütfen tekrar deneyin.',
        variant: 'destructive',
        duration: 3000,
      });
      setTimeout(() => setStatus('idle'), 3000);
    }
  }, [status, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.alreadySubscribed) {
          toast({
            title: 'Zaten Abonesiniz!',
            description: data.message || 'Bu e-posta adresi zaten bültene abone.',
            variant: 'default',
            duration: 4000,
          });
        } else {
          toast({
            title: 'Başarılı!',
            description: data.message || 'Bültene başarıyla abone oldunuz.',
            variant: 'default',
            duration: 3000,
          });
        }
        setStatus('success');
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

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-xl shadow-blue-500/10 border border-blue-100/50">
          {/* Gradient Header */}
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-8 py-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                <Mail className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Günlük Mevzuat Bülteni</h3>
                <p className="text-blue-100 text-sm mt-0.5">
                  Türkiye'nin en güncel finans ve vergi bilgileri
                </p>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="bg-white px-8 py-6">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresinizi yazın..."
                  required
                  disabled={status === 'loading' || status === 'success'}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border-2 border-gray-100 text-gray-800 text-base placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-all duration-200 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-emerald-500 disabled:to-emerald-400 text-white font-semibold text-base whitespace-nowrap transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 disabled:shadow-emerald-500/30 flex items-center justify-center gap-2"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Gönderiliyor...
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Abone Oldunuz!
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Abone Ol
                  </>
                )}
              </button>
            </form>

            {/* Feature badges */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-5 pt-5 border-t border-gray-100">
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
          </div>
        </div>
      </div>
    </section>
  );
}
