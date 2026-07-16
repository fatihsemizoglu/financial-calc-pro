import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useRecentCalculations } from '@/lib/apiQueries';
import {
  Mail,
  Send,
  CheckCircle2,
  Loader2,
  Info,
  ArrowRight,
  Calculator,
  BookOpen,
  CalendarDays,
  Sparkles,
  PartyPopper,
  Newspaper,
  Shield,
} from 'lucide-react';

const PERKS = [
  { icon: Newspaper, label: 'Günlük mevzuat özeti', desc: 'Yasalar ve tebliğler' },
  { icon: CalendarDays, label: 'Vergi takvimi hatırlatması', desc: 'Önemli tarihler' },
  { icon: Calculator, label: 'Yeni hesaplama araçları', desc: 'İlk siz haberdar olun' },
  { icon: Shield, label: 'KVKK uyumlu & istediğinde çıkış', desc: 'Veriler korunur' },
];

export function HomeNewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'exists'>('idle');
  const { toast } = useToast();
  const { data: recentCalcs } = useRecentCalculations(6);

  const recommendations = useMemo(() => {
    if (!recentCalcs?.length) return [];
    return [...recentCalcs].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 4);
  }, [recentCalcs]);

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
            duration: 5000,
          });
          setStatus('exists');
          setEmail('');
        } else {
          toast({
            title: 'Başarılı!',
            description: data.message || 'Bültene başarıyla abone oldunuz.',
            variant: 'default',
            duration: 3000,
          });
          setStatus('success');
          setEmail('');
        }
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

  const isSubscribed = status === 'success' || status === 'exists';

  if (isSubscribed) {
    return (
      <div className="w-full h-full rounded-2xl overflow-hidden shadow-xl shadow-emerald-500/10 border border-emerald-100/60 bg-white flex flex-col">
        {/* Congrats header — FDM afterinstall style */}
        <div className="relative bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-500 px-6 py-7 text-center overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 30%, white 0, transparent 40%), radial-gradient(circle at 80% 70%, white 0, transparent 35%)',
            }}
          />
          <div className="relative z-10">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm ring-2 ring-white/30 shadow-lg">
              {status === 'exists' ? (
                <Info className="h-7 w-7 text-white" />
              ) : (
                <PartyPopper className="h-7 w-7 text-white" />
              )}
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {status === 'exists' ? 'Zaten Abonesiniz!' : 'Tebrikler!'}
            </h3>
            <p className="mt-1.5 text-sm text-emerald-50/95 max-w-sm mx-auto leading-relaxed">
              {status === 'exists' ? (
                <>
                  Bu e-posta adresi bültene kayıtlı. Mevzuat ve finans güncellemeleri size ulaşmaya
                  devam edecek.
                </>
              ) : (
                <>
                  <em className="not-italic font-medium">Bültene başarıyla abone oldunuz.</em>
                  <br />
                  Her sabah güncel mevzuat özeti e-postanızda.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Recommended tools — like FDM "Latest and popular software" */}
        <div className="flex-1 px-5 py-4 bg-slate-50/80">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-800">Popüler hesaplamalar</h4>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {recommendations.map((calc) => (
                <Link
                  key={calc.id}
                  href={`/hesaplama/${calc.slug}`}
                  className="group flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-emerald-300 hover:shadow-md hover:bg-emerald-50/40 transition-all duration-200"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-sm">
                    <Calculator className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:text-emerald-700">
                      {calc.title}
                    </span>
                    {calc.viewCount != null && calc.viewCount > 0 && (
                      <span className="mt-0.5 block text-[10px] text-slate-400">
                        {calc.viewCount.toLocaleString('tr-TR')} görüntülenme
                      </span>
                    )}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: '/hesaplamalar', label: 'Tüm hesaplamalar', icon: Calculator },
                { href: '/blog', label: 'Blog yazıları', icon: BookOpen },
                { href: '/vergi-takvimi', label: 'Vergi takvimi', icon: CalendarDays },
                { href: '/iletisim', label: 'İletişim', icon: Mail },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all"
                >
                  <item.icon className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="text-[12px] font-semibold text-slate-700 group-hover:text-emerald-700">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Quick links — FDM "Popular tutorials" vibe */}
          <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-emerald-700 transition-colors"
              >
                <BookOpen className="h-3 w-3" />
                Blog
              </Link>
              <span className="text-slate-300">·</span>
              <Link
                href="/vergi-takvimi"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-emerald-700 transition-colors"
              >
                <CalendarDays className="h-3 w-3" />
                Vergi takvimi
              </Link>
            </div>
            <Link
              href="/hesaplamalar"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              Tümünü gör
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-xl shadow-blue-500/10 border border-blue-100/50 flex flex-col">
      {/* Gradient Header — centered */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 px-6 py-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg">
          <Mail className="h-7 w-7 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">Günlük Mevzuat Bülteni</h3>
        <p className="text-blue-100 text-sm mt-1 max-w-xs mx-auto leading-relaxed">
          Türkiye'nin en güncel finans ve vergi bilgileri, her sabah e-postanızda
        </p>
      </div>

      {/* Form + perks — fills remaining height, centered */}
      <div className="flex-1 flex flex-col bg-white px-6 py-5">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresinizi yazın..."
              required
              disabled={status === 'loading'}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-100 text-gray-800 text-base placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-all duration-200 disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>
          <button
            type="submit"
            disabled={status === 'loading'}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-base whitespace-nowrap transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 flex items-center justify-center gap-2"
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
        </form>

        {status === 'error' && (
          <p className="mt-2.5 text-sm text-red-600 text-center">
            Bir hata oluştu. Lütfen tekrar deneyin.
          </p>
        )}

        {/* What you get — fills the space, content-relevant */}
        <div className="flex-1 mt-4 grid grid-cols-2 gap-2.5 content-center">
          {PERKS.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex items-start gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold leading-tight text-gray-800">
                  {label}
                </span>
                <span className="block text-[10.5px] leading-tight text-gray-400">{desc}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Trust badges at the very bottom */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-100">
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
  );
}
