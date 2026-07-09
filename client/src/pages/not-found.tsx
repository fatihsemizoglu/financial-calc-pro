import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft, FileText, Calculator, TrendingUp } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { HeroSearch } from '@/components/Search/HeroSearch';

// Popular calculations to show on 404 page
const POPULAR_SLUGS = [
  { slug: 'kredi-hesaplama', label: 'Kredi Hesaplama' },
  { slug: 'kdv-hesaplama', label: 'KDV Hesaplama' },
  { slug: 'faiz-hesaplama', label: 'Faiz Hesaplama' },
  { slug: 'maas-hesaplama', label: 'Maaş Hesaplama' },
];

export default function NotFound() {
  // SEO for 404 page — noindex so soft-404s don't enter the index
  useSEO({
    title: 'Sayfa Bulunamadı (404)',
    description: 'Aradığınız sayfa bulunamadı. Ana sayfaya dönüp aramaya devam edin.',
    keywords: ['404', 'sayfa bulunamadı', 'hata'],
    noindex: true,
    nofollow: true,
  });

  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-red-400/10 via-orange-400/10 to-yellow-400/10 rounded-full blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, delay: 0.3, ease: 'easeOut' }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-tl from-blue-400/10 via-cyan-400/10 to-teal-400/10 rounded-full blur-3xl"
        />
        {/* Floating 404 */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[200px] font-black text-slate-100 select-none pointer-events-none"
        >
          404
        </motion.div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500" />
            <CardHeader className="text-center pb-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center"
              >
                <div className="text-6xl font-bold text-transparent bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text">
                  404
                </div>
              </motion.div>
              <CardTitle className="text-3xl font-bold text-slate-900">Sayfa Bulunamadı</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <p className="text-center text-lg text-slate-600">
                Aradığınız sayfa mevcut değil veya taşınmış olabilir.
              </p>

              {/* Search Bar */}
              <div className="max-w-xl mx-auto">
                <HeroSearch
                  compact={true}
                  placeholder="Sayfa ara..."
                  onResultSelect={(result) => {
                    const path =
                      result.type === 'calculation'
                        ? `/hesaplama/${result.slug}`
                        : `/blog/${result.slug}`;
                    window.location.href = path;
                  }}
                />
              </div>

              {/* Popular Links */}
              <div className="pt-6 border-t border-slate-100">
                <p className="text-sm text-slate-500 mb-4 text-center flex items-center justify-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                  Popüler sayfalarımızı ziyaret edebilirsiniz:
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Link href="/">
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:border-blue-300 hover:text-blue-600"
                    >
                      <Home className="mr-2 h-4 w-4" />
                      Ana Sayfa
                    </Button>
                  </Link>
                  <Link href="/blog">
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:border-violet-300 hover:text-violet-600"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Blog
                    </Button>
                  </Link>
                  <Link href="/hesaplamalar">
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:border-green-300 hover:text-green-600"
                    >
                      <Calculator className="mr-2 h-4 w-4" />
                      Hesaplamalar
                    </Button>
                  </Link>
                  <Link href="/iletisim">
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:border-blue-300 hover:text-blue-600"
                    >
                      İletişim
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Popular Calculations */}
              <div className="pt-4">
                <p className="text-sm text-slate-500 mb-3 text-center flex items-center justify-center gap-2">
                  <Calculator className="h-4 w-4 text-blue-500" />
                  Popüler hesaplamalar:
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {POPULAR_SLUGS.map((calc) => (
                    <Link key={calc.slug} href={`/hesaplama/${calc.slug}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50"
                      >
                        <TrendingUp className="mr-1.5 h-3 w-3" />
                        {calc.label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-4">
                <Link href="/">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
                  >
                    <Home className="mr-2 h-5 w-5" />
                    Ana Sayfaya Dön
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Geri Dön
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Help Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-sm text-slate-500 mt-8"
        >
          Hala sorun yaşıyorsanız{' '}
          <Link href="/iletisim" className="text-blue-600 hover:underline">
            iletişime geçin
          </Link>
        </motion.p>
      </div>
    </div>
  );
}
