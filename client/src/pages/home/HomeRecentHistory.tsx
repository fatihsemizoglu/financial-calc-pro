import { motion } from 'framer-motion';
import { Clock, ArrowRight, Calculator, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';

export function HomeRecentHistory() {
  const { history, clearHistory } = useCalculationHistory();

  if (history.length === 0) return null;

  return (
    <section className="py-10 bg-gradient-to-b from-white to-slate-50">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Son Kullanılanlar</h2>
              <p className="text-sm text-slate-500">En son kullandığınız hesaplama araçları</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearHistory}
            className="text-slate-500 hover:text-red-500 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Geçmişi Temizle
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {history.slice(0, 5).map((entry, index) => (
            <motion.div
              key={entry.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/hesaplama/${entry.slug}`}>
                <Card className="h-full bg-white border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 cursor-pointer group overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-violet-500 to-purple-500" />
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                        <Calculator className="w-4 h-4 text-violet-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug">
                          {entry.title}
                        </h3>
                        {entry.category && (
                          <p className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">
                            {entry.category}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(entry.timestamp).toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
