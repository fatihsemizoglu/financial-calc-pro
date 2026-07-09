import { useMemo } from 'react';

interface Props {
  content: string;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim();
}

function wordCount(text: string): number {
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}

const TARGET_WORDS = 500;

function getReadiness(wordCount: number): { score: number; label: string; color: string } {
  if (wordCount >= TARGET_WORDS) return { score: 100, label: 'Hazır', color: 'bg-green-500' };
  if (wordCount >= 300) return { score: Math.round((wordCount / TARGET_WORDS) * 100), label: 'İyi', color: 'bg-blue-500' };
  if (wordCount >= 150) return { score: Math.round((wordCount / TARGET_WORDS) * 100), label: 'Geliştirilebilir', color: 'bg-amber-500' };
  return { score: Math.round((wordCount / TARGET_WORDS) * 100), label: 'Yetersiz', color: 'bg-red-500' };
}

export function ContentReadinessIndicator({ content }: Props) {
  const plainText = useMemo(() => stripHtml(content), [content]);
  const count = useMemo(() => wordCount(plainText), [plainText]);
  const { score, label, color } = getReadiness(count);

  return (
    <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-slate-700">İçerik Analizi</span>
        <span className="text-xs text-slate-500">
          {count} / {TARGET_WORDS} kelime
        </span>
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-1">
        <span className={`text-xs font-medium ${score < 50 ? 'text-red-600' : score < 100 ? 'text-amber-600' : 'text-green-600'}`}>
          {label} — AI SEO Puanı: {score}/100
        </span>
        {count < TARGET_WORDS && (
          <span className="text-xs text-slate-400">
            +{TARGET_WORDS - count} kelime daha önerilir
          </span>
        )}
      </div>
      {count < TARGET_WORDS && (
        <div className="mt-2 text-xs text-slate-400 leading-relaxed border-t border-slate-200 pt-2">
          <p className="font-medium text-slate-500 mb-1">AI ve SEO için önerilen içerik yapısı:</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Giriş: Hesaplama nedir, kimler kullanır</li>
            <li>Formül ve hesaplama yöntemi açıklaması</li>
            <li>Sayısal örnek (gerçek verilerle)</li>
            <li>Kullanım alanları ve faydaları</li>
            <li>Sık sorulan sorular (en az 3-5 adet)</li>
          </ul>
        </div>
      )}
    </div>
  );
}
