import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  TrendingUp,
  Shield,
  PiggyBank,
  CreditCard,
  Lightbulb,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface Question {
  id: string;
  text: string;
  options: { value: number; label: string }[];
  category: 'emergency' | 'debt' | 'savings' | 'income' | 'insurance';
}

const QUESTIONS: Question[] = [
  {
    id: 'emergency',
    text: 'Acil durum fonunuz kaç aylık giderinizi karşılar?',
    category: 'emergency',
    options: [
      { value: 0, label: 'Hiç yok' },
      { value: 1, label: '1 aydan az' },
      { value: 2, label: '1-3 ay' },
      { value: 3, label: '3-6 ay' },
      { value: 4, label: '6+ ay' },
    ],
  },
  {
    id: 'debt_ratio',
    text: 'Aylık gelirinizin yüzde kaçı borç ödemelerine gidiyor?',
    category: 'debt',
    options: [
      { value: 4, label: '%0 (Borçsuz)' },
      { value: 3, label: '%1-20' },
      { value: 2, label: '%21-40' },
      { value: 1, label: '%41-60' },
      { value: 0, label: '%60+' },
    ],
  },
  {
    id: 'savings',
    text: 'Gelirinizin ne kadarını düzenli olarak biriktirebiliyorsunuz?',
    category: 'savings',
    options: [
      { value: 0, label: 'Hiç biriktiremiyorum' },
      { value: 1, label: '%1-5' },
      { value: 2, label: '%6-15' },
      { value: 3, label: '%16-30' },
      { value: 4, label: '%30+' },
    ],
  },
  {
    id: 'income_stability',
    text: 'Gelir kaynağınız ne kadar istikrarlı?',
    category: 'income',
    options: [
      { value: 1, label: 'Düzensiz/Geçici' },
      { value: 2, label: 'Serbest Çalışan (Değişken)' },
      { value: 3, label: 'Sözleşmeli (1-2 yıl)' },
      { value: 4, label: 'Kadrolu/Kalıcı' },
    ],
  },
  {
    id: 'insurance',
    text: 'Hangi sigortalara sahipsiniz?',
    category: 'insurance',
    options: [
      { value: 0, label: 'Hiçbiri' },
      { value: 1, label: 'Sadece SGK' },
      { value: 2, label: 'SGK + Özel Sağlık' },
      { value: 3, label: 'SGK + Özel Sağlık + Hayat' },
      { value: 4, label: 'Kapsamlı (SGK + Özel + Hayat + Konut/Araç)' },
    ],
  },
  {
    id: 'investment',
    text: 'Yatırım alışkanlıklarınız nasıl?',
    category: 'savings',
    options: [
      { value: 0, label: 'Yatırım yapmıyorum' },
      { value: 1, label: 'Sadece nakit/altın' },
      { value: 2, label: 'Döviz + Altın' },
      { value: 3, label: 'Fon/Hisse + Döviz' },
      { value: 4, label: 'Çeşitlendirilmiş portföy' },
    ],
  },
  {
    id: 'budget',
    text: 'Bütçe takibi yapıyor musunuz?',
    category: 'income',
    options: [
      { value: 0, label: 'Hiç takip etmiyorum' },
      { value: 1, label: 'Aklımda tutuyorum' },
      { value: 2, label: 'Basit not alıyorum' },
      { value: 3, label: 'Dijital araç kullanıyorum' },
      { value: 4, label: 'Detaylı bütçe ve raporlama' },
    ],
  },
  {
    id: 'credit_score',
    text: 'Kredi notunuzu nasıl değerlendirirsiniz?',
    category: 'debt',
    options: [
      { value: 0, label: 'Bilmiyorum/Düşük' },
      { value: 1, label: 'Orta altı' },
      { value: 2, label: 'Orta' },
      { value: 3, label: 'İyi' },
      { value: 4, label: 'Çok iyi' },
    ],
  },
];

const CATEGORY_LABELS: Record<string, { label: string; icon: typeof Heart; color: string }> = {
  emergency: { label: 'Acil Durum', icon: Shield, color: 'text-blue-500' },
  debt: { label: 'Borç Yönetimi', icon: CreditCard, color: 'text-red-500' },
  savings: { label: 'Tasarruf & Yatırım', icon: PiggyBank, color: 'text-emerald-500' },
  income: { label: 'Gelir & Bütçe', icon: TrendingUp, color: 'text-violet-500' },
  insurance: { label: 'Sigorta & Koruma', icon: Heart, color: 'text-rose-500' },
};

function getCategoryInfo(cat: string) {
  return CATEGORY_LABELS[cat] ?? { label: cat, icon: Heart, color: 'text-slate-500' };
}

function getScoreLevel(score: number) {
  if (score >= 28)
    return {
      level: 'Mükemmel',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      progress: 'bg-emerald-500',
      description:
        'Finansal sağlığınız mükemmel durumda. Mevcut stratejinizi koruyun ve portföyünüzü çeşitlendirmeye devam edin.',
    };
  if (score >= 22)
    return {
      level: 'İyi',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      progress: 'bg-blue-500',
      description:
        'Finansal durumunuz iyi. Acil durum fonunuzu ve yatırımlarınızı büyütmeye odaklanın.',
    };
  if (score >= 16)
    return {
      level: 'Orta',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      progress: 'bg-amber-500',
      description:
        'Finansal sağlığınız orta seviyede. Borç yönetimi ve tasarruf alışkanlıkları geliştirmeye çalışın.',
    };
  if (score >= 10)
    return {
      level: 'Zayıf',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      progress: 'bg-orange-500',
      description:
        'Finansal durumunuz iyileştirilmesi gerekiyor. Acil durum fonu oluşturun ve borçlarınızı yapılandırın.',
    };
  return {
    level: 'Kritik',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    progress: 'bg-red-500',
    description:
      'Finansal sağlığınız kritik seviyede. Bir finans danışmanından destek almanız önerilir.',
  };
}

const RECOMMENDATIONS: Record<string, string[]> = {
  emergency: [
    'Acil durum fonu oluşturun: En az 3-6 aylık giderinizi karşılayacak birikim hedefleyin.',
    'Acil durum fonunuzu vadeli hesap veya para piyasası fonunda değerlendirin.',
    "Her ay gelirinizin en az %5'ini acil durum fonuna ayırın.",
  ],
  debt: [
    'Borçlarınızı yapılandırarak daha düşük faiz oranlarından faydalanın.',
    'Önce yüksek faizli borçları (kredi kartı) kapatmaya odaklanın.',
    "Toplam borç ödemenizin gelirinizin %30'unu geçmemesine dikkat edin.",
  ],
  savings: [
    'Düzenli tasarruf alışkanlığı edinin: Otomatik talimatla her ay birikim yapın.',
    'Portföyünüzü çeşitlendirin: Altın, döviz, hisse senedi ve fonlar arasında dağıtın.',
    'Uzun vadeli yatırım için BES (Bireysel Emeklilik Sistemi) değerlendirin.',
  ],
  income: [
    'Bütçe takibi için dijital bir uygulama kullanmaya başlayın.',
    'Ek gelir kaynakları oluşturun: Freelance, danışmanlık veya online işler.',
    'Gelir-gider tablosu çıkararak gereksiz harcamaları belirleyin.',
  ],
  insurance: [
    "Özel sağlık sigortası yaptırarak SGK'nın karşılamadığı durumlara hazırlıklı olun.",
    'Hayat sigortası ile ailenizi güvence altına alın.',
    'Konut ve araç gibi önemli varlıklarınızı sigortalayın.',
  ],
};

export default function FinancialHealthScore() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const score = useMemo(() => {
    return Object.values(answers).reduce((sum, v) => sum + v, 0);
  }, [answers]);

  const level = getScoreLevel(score);

  const categoryScores = useMemo(() => {
    const catScores: Record<string, { sum: number; count: number }> = {};
    for (const q of QUESTIONS) {
      if (answers[q.id] !== undefined) {
        if (!catScores[q.category]) catScores[q.category] = { sum: 0, count: 0 };
        const cat = catScores[q.category]!;
        cat.sum += answers[q.id]!;
        cat.count++;
      }
    }
    return catScores;
  }, [answers]);

  const handleAnswer = (value: number) => {
    const q = QUESTIONS[currentQuestion];
    if (!q) return;
    const newAnswers = { ...answers, [q.id]: value };
    setAnswers(newAnswers);
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setAnswers(newAnswers);
      setShowResult(true);
    }
  };

  const lowestCategories = useMemo(() => {
    return Object.entries(categoryScores)
      .map(([cat, { sum, count }]) => ({ category: cat, avg: count > 0 ? sum / count : 0 }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 2);
  }, [categoryScores]);

  const handleReset = () => {
    setAnswers({});
    setCurrentQuestion(0);
    setShowResult(false);
  };

  const progress =
    QUESTIONS.length > 0 ? (Object.keys(answers).length / QUESTIONS.length) * 100 : 0;

  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white">
          <div className="container mx-auto px-4 py-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-white/20 rounded-xl">
                <Heart className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Finansal Sağlık Skorunuz</h1>
                <p className="text-white/80 mt-1">Kişisel finansal durum değerlendirmeniz hazır</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <Card className={`border-2 ${level.border} ${level.bg}`}>
                <CardContent className="p-8 text-center">
                  <div className="w-24 h-24 rounded-full bg-white mx-auto flex items-center justify-center shadow-lg mb-4">
                    <span className={`text-4xl font-bold ${level.color}`}>{score}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-1">/ {QUESTIONS.length * 4} puan</p>
                  <h2 className={`text-2xl font-bold ${level.color} mb-2`}>{level.level}</h2>
                  <p className="text-slate-600">{level.description}</p>
                  <Progress
                    value={(score / (QUESTIONS.length * 4)) * 100}
                    className={`h-2 mt-4 [&>div]:${level.progress}`}
                  />
                </CardContent>
              </Card>
            </motion.div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kategori Bazında Değerlendirme</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(categoryScores).map(([cat, { sum, count }]) => {
                  const info = getCategoryInfo(cat);
                  const Icon = info.icon;
                  const avg = sum / count;
                  const max = 4;
                  return (
                    <div key={cat} className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Icon className={`h-4 w-4 ${info.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-slate-700">{info.label}</span>
                          <span className="text-slate-500">
                            {avg.toFixed(1)} / {max}
                          </span>
                        </div>
                        <Progress value={(avg / max) * 100} className="h-1.5" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {lowestCategories.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    İyileştirme Önerileri
                  </CardTitle>
                  <CardDescription>En düşük puanlı alanlara odaklanın</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {lowestCategories.map(({ category }) => (
                    <div key={category}>
                      <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                        {(() => {
                          const info = getCategoryInfo(category);
                          const Icon = info.icon;
                          return (
                            <>
                              <Icon className={`h-4 w-4 ${info.color}`} />
                              {info.label}
                            </>
                          );
                        })()}
                      </h4>
                      <ul className="space-y-1.5">
                        {RECOMMENDATIONS[category]?.map((rec, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                            <ArrowRight className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="text-center">
              <Button onClick={handleReset} variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Testi Tekrarla
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = QUESTIONS[currentQuestion];
  if (!question) return null;
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <Heart className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Finansal Sağlık Skoru</h1>
              <p className="text-white/80 mt-1">
                8 soruluk test ile finansal durumunuzu değerlendirin
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-xl mx-auto">
          <div className="mb-6">
            <div className="flex justify-between text-sm text-slate-500 mb-2">
              <span>
                Soru {currentQuestion + 1}/{QUESTIONS.length}
              </span>
              <span>%{Math.round(progress)} tamamlandı</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    {(() => {
                      const info = getCategoryInfo(question.category);
                      const Icon = info.icon;
                      return (
                        <span
                          className={`text-xs font-medium flex items-center gap-1 ${info.color}`}
                        >
                          <Icon className="h-3 w-3" />
                          {info.label}
                        </span>
                      );
                    })()}
                  </div>
                  <CardTitle className="text-lg">{question.text}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {question.options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleAnswer(option.value)}
                      className={`w-full text-left p-3 rounded-lg border transition-all hover:border-emerald-300 hover:bg-emerald-50 ${
                        answers[question.id] === option.value
                          ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500'
                          : 'border-slate-200'
                      }`}
                    >
                      <span className="text-sm font-medium text-slate-700">{option.label}</span>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-4">
            <Button
              variant="ghost"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
            >
              Önceki
            </Button>
            <span className="text-xs text-slate-400 self-center">
              {currentQuestion + 1} / {QUESTIONS.length}
            </span>
            <div />
          </div>
        </div>
      </div>
    </div>
  );
}
