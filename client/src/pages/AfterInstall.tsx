import { useState, useEffect, useRef, useCallback, type FormEvent } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  CheckCircle2,
  Mail,
  Loader2,
  Bell,
  Calendar,
  Newspaper,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Send,
  Shield,
} from 'lucide-react';

type PageStep = 'success' | 'subscribe' | 'subscribed';

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
    };
    resize();
    globalThis.addEventListener('resize', resize);

    const count = Math.min(45, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 42000));
    const nodes: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }[] = [];

    for (let k = 0; k < count; k++) {
      nodes.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2.2 + 1,
        alpha: Math.random() * 0.4 + 0.2,
      });
    }

    let animId = 0;
    const animate = () => {
      if (!canvas || !ctx) return;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#031627';
      ctx.fillRect(0, 0, w, h);

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0) node.x = w;
        if (node.x > w) node.x = 0;
        if (node.y < 0) node.y = h;
        if (node.y > h) node.y = 0;
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]!;
          const b = nodes[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(96, 165, 250, ${0.12 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${node.alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => {
      globalThis.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.8 }}
    />
  );
}

function SuccessIcon() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, type: 'spring', stiffness: 200, damping: 15 }}
      className="relative mx-auto mb-6"
    >
      <motion.div
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 flex items-center justify-center shadow-2xl shadow-emerald-500/40"
      >
        <CheckCircle2 className="w-12 h-12 text-white" />
      </motion.div>
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-emerald-400/20 blur-xl -z-10"
      />
    </motion.div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={i < rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}
          style={{ fontSize: 11 }}
        >
          ★
        </span>
      ))}
    </span>
  );
}

const features = [
  {
    icon: Newspaper,
    title: 'Günlük Mevzuat Bülteni',
    desc: 'Her sabah e-posta kutunda güncel vergi ve finans mevzuatı',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Calendar,
    title: 'Vergi Takvimi Hatırlatmaları',
    desc: 'Beyanname ve ödeme tarihlerini kaçırma, anında bildirim al',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: TrendingUp,
    title: 'Haftalık Piyasa Raporu',
    desc: 'Kur, faiz ve enflasyon verileriyle hazırlanmış özet analiz',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Bell,
    title: 'Özel Duyurular',
    desc: 'Mali müşavirler ve muhasebeciler için kritik uyarılar',
    gradient: 'from-amber-500 to-orange-500',
  },
];

const popularTools = [
  {
    name: 'Kıdem Tazminatı',
    icon: '\uD83D\uDCB0',
    rating: 5,
    votes: 128,
    desc: 'Kıdem ve ihbar tazminatı hesaplama',
    url: '/hesaplama/kidem-tazminati',
  },
  {
    name: 'Enflasyon Farkı',
    icon: '\uD83D\uDCC8',
    rating: 4,
    votes: 73,
    desc: 'TÜFE/Yİ-ÜFE endeks hesaplamaları',
    url: '/hesaplama/enflasyon',
  },
  {
    name: 'KDV Hesaplama',
    icon: '\uD83E\uDDFE',
    rating: 5,
    votes: 201,
    desc: 'KDV dahil/hariç hesaplama',
    url: '/hesaplama/kdv',
  },
  {
    name: 'Stopaj Hesaplama',
    icon: '\uD83C\uDFDB',
    rating: 5,
    votes: 112,
    desc: 'Mevduat faizi stopaj hesaplama',
    url: '/hesaplama/stopaj',
  },
  {
    name: 'Asgari Ücret',
    icon: '\uD83D\uDCCB',
    rating: 4,
    votes: 156,
    desc: 'Asgari ücret ve AGİ hesaplamaları',
    url: '/hesaplama/asgari-ucret',
  },
  {
    name: 'KKM Getiri',
    icon: '\uD83D\uDCB5',
    rating: 5,
    votes: 95,
    desc: 'Kur korumalı mevduat getiri hesaplama',
    url: '/hesaplama/kkm',
  },
  {
    name: 'Kira Gelir Vergisi',
    icon: '\uD83C\uDFE0',
    rating: 4,
    votes: 67,
    desc: 'Kira geliri istisna ve vergi hesaplama',
    url: '/hesaplama/kira-gelir',
  },
  {
    name: 'Döviz Hesaplama',
    icon: '\uD83C\uDF0D',
    rating: 5,
    votes: 183,
    desc: 'TCMB kurları ile çapraz döviz',
    url: '/hesaplama/doviz',
  },
];

export default function AfterInstall() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<PageStep>('success');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const categories = ['Vergi', 'Kur', 'Enflasyon', 'Maaş', 'Kredi', 'Yatırım', 'SGK', 'Emlak'];

  useEffect(() => {
    if (step === 'success') {
      const t = setTimeout(() => setStep('subscribe'), 3000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [step]);

  const handleSubscribe = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!email) return;
      setIsSubscribing(true);
      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        if (res.ok) setStep('subscribed');
      } catch {
        /* silent */
      } finally {
        setIsSubscribing(false);
      }
    },
    [email],
  );

  return (
    <div className="min-h-screen bg-slate-950">
      <Helmet>
        <title>Kurulum Başarılı - FinancialCalcPro</title>
        <meta name="description" content="FinancialCalcPro başarıyla yüklendi." />
      </Helmet>

      <section className="relative min-h-screen flex items-center justify-center px-4 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#041427] via-[#08214b] to-[#02101f]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.15),transparent_35%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(129,140,248,0.12),transparent_40%)]" />
        <ParticleCanvas />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(96,165,250,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(96,165,250,0.08) 1px,transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />

        <div className="relative z-10 w-full max-w-2xl mx-auto text-center">
          <AnimatePresence mode="wait">
            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <SuccessIcon />
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4"
                >
                  Tebrikler!
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
                  className="text-xl sm:text-2xl"
                >
                  <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-violet-300 bg-clip-text text-transparent font-semibold">
                    FinancialCalcPro başarıyla kuruldu
                  </span>
                </motion.p>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.25, ease: 'easeOut' }}
                  className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-slate-300 text-sm"
                >
                  <Sparkles className="w-4 h-4 text-sky-300" /> Size özel içerikler hazırlanıyor...
                </motion.div>
              </motion.div>
            )}

            {step === 'subscribe' && (
              <motion.div
                key="subscribe"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/30"
                >
                  <Mail className="w-10 h-10 text-white" />
                </motion.div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-3">
                  Finansal Bültene
                  <br />
                  <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
                    Şimdi Katılın
                  </span>
                </h1>
                <p className="text-lg text-slate-400 mb-8 max-w-md mx-auto">
                  Türkiye'nin en güncel vergi, mevzuat ve finans haberleri her sabah e-posta
                  kutunuzda
                </p>
                <form onSubmit={handleSubscribe} className="max-w-md mx-auto">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="E-posta adresinizi yazın"
                        required
                        disabled={isSubscribing}
                        className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:bg-white/15 transition-all backdrop-blur-sm disabled:opacity-50"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubscribing}
                      className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold whitespace-nowrap transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubscribing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" /> Gönderiliyor...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" /> Abone Ol
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-slate-500 text-sm mt-3">
                    KVKK kapsamında verileriniz güvende. Dilediğiniz zaman abonelikten
                    çıkabilirsiniz.
                  </p>
                </form>
              </motion.div>
            )}

            {step === 'subscribed' && (
              <motion.div
                key="subscribed"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/30"
                >
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </motion.div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
                  Başarıyla Katıldınız!
                </h1>
                <p className="text-lg text-slate-400 mb-8">
                  Artık güncel mevzuat ve finans haberlerini kaçırmayacaksınız.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="relative px-4 pb-24 -mt-32">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-blue-400 bg-blue-500/10 px-4 py-1.5 rounded-full mb-4">
              Abone Avantajları
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Size Özel İçerikler</h2>
            <p className="text-slate-400 mt-2 max-w-lg mx-auto">
              Abonelerimize özel hazırladığımız içeriklerle finansal takibinizi kolaylaştırın
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="group relative bg-white/[0.04] backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 hover:bg-white/[0.07] hover:border-white/20 transition-all"
              >
                <div
                  className={
                    'w-12 h-12 rounded-xl bg-gradient-to-br ' +
                    f.gradient +
                    ' flex items-center justify-center mb-4 shadow-lg'
                  }
                >
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 dark:bg-gray-950 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-sky-600 dark:text-sky-400 mb-2">
              Öne Çıkanlar
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
              Popüler Hesaplama Araçları
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto mt-3">
              En çok kullanılan finansal hesaplama araçlarımızı keşfedin.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-7 items-start">
            <aside className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Kategoriler
              </h3>
              <ul className="space-y-0.5">
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => setSelectedCat(selectedCat === cat ? null : cat)}
                      className={
                        'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-all ' +
                        (selectedCat === cat
                          ? 'bg-sky-600 text-white'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-sky-600')
                      }
                    >
                      <span>{cat}</span>
                      <span className="text-xs font-semibold opacity-60">
                        {Math.floor(Math.random() * 30) + 1}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {popularTools.map((tool) => (
                  <Link
                    key={tool.name}
                    to={tool.url}
                    className="group flex flex-col gap-2.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-sky-500 hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800 text-2xl">
                      {tool.icon}
                    </div>
                    <div className="text-sm font-extrabold leading-tight text-gray-900 dark:text-white group-hover:text-sky-600 transition-colors">
                      {tool.name}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StarRating rating={tool.rating} />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        ({tool.votes})
                      </span>
                    </div>
                    <div className="line-clamp-2 flex-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                      {tool.desc}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-24">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative rounded-3xl bg-gradient-to-br from-blue-600/20 via-violet-600/10 to-slate-900 border border-blue-500/20 p-8 sm:p-12 overflow-hidden backdrop-blur-sm">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl" />
            <Shield className="w-12 h-12 text-blue-400 mx-auto mb-6" />
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">Verileriniz Güvende</h3>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
              KVKK kapsamında e-posta adresiniz güvenle saklanır, üçüncü taraflarla asla
              paylaşılmaz.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40"
            >
              Ana Sayfaya Dön <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#132a3e] py-10 px-4 text-[#cbd5e0]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-7 mb-7">
            <div>
              <h4 className="text-white text-sm font-bold tracking-wide mb-3">Ürün</h4>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Ana Sayfa
                  </Link>
                </li>
                <li>
                  <Link to="/hesaplamalar" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Hesaplamalar
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-bold tracking-wide mb-3">Topluluk</h4>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/iletisim" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    İletişim
                  </Link>
                </li>
                <li>
                  <Link to="/hakkimizda" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Hakkımızda
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-bold tracking-wide mb-3">Yasal</h4>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/gizlilik" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Gizlilik Politikası
                  </Link>
                </li>
                <li>
                  <Link to="/kullanim" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Kullanım Şartları
                  </Link>
                </li>
                <li>
                  <Link to="/cerez" className="text-sm text-[#9db0c4] hover:text-sky-400">
                    Çerez Politikası
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-bold tracking-wide mb-3">Bizi Takip Edin</h4>
              <div className="flex gap-2.5">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 text-white hover:-translate-y-0.5 hover:bg-sky-600 transition-all"
                  aria-label="Twitter"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 text-white hover:-translate-y-0.5 hover:bg-sky-600 transition-all"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 pt-4 text-center text-xs text-[#7d90a4]">
            &copy; {new Date().getFullYear()} FinancialCalcPro. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </div>
  );
}
