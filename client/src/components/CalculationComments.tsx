import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Star, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { db, type CalculationComment } from '@/lib/api';

function StarRow({
  value,
  onChange,
  size = 'h-5 w-5',
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={
            onChange ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'
          }
          aria-label={`${n} yıldız`}
        >
          <Star
            className={`${size} ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
          />
        </button>
      ))}
    </div>
  );
}

interface CalculationCommentsProps {
  calculationId: string;
  calculationSlug: string;
  calculationTitle: string;
}

/**
 * Hesaplama sayfası yorumları + 1-5 yıldız puanlama.
 * Yorumlar moderasyonludur (onay sonrası yayınlanır).
 */
export function CalculationComments({
  calculationId,
  calculationSlug,
  calculationTitle,
}: CalculationCommentsProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState<number>(5);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [content, setContent] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['calculation-comments', calculationSlug],
    queryFn: () => db.comments.getByCalculation(calculationSlug),
    staleTime: 60_000,
  });

  const submit = useMutation({
    mutationFn: () =>
      db.comments.createForCalculation({
        calculationId,
        rating,
        authorName,
        authorEmail,
        content,
      }),
    onSuccess: () => {
      setAuthorName('');
      setAuthorEmail('');
      setContent('');
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ['calculation-comments', calculationSlug] });
    },
  });

  const comments: CalculationComment[] = data?.comments || [];
  const { average, count } = data?.rating || { average: null, count: 0 };

  return (
    <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
      <CardHeader className="pb-3">
        <CardTitle className="flex min-w-0 flex-wrap items-center justify-between gap-3 text-lg sm:text-xl">
          <span className="flex min-w-0 items-center gap-3">
            <span className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl">
              <MessageSquare className="h-6 w-6 text-white" />
            </span>
            <span className="min-w-0">
              <span className="text-slate-900 break-words">Yorumlar &amp; Puanlama</span>
              <p className="text-sm font-normal text-slate-500 mt-0.5">
                {average !== null ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <strong>{average}</strong>/5 · {count} değerlendirme
                  </span>
                ) : (
                  `${calculationTitle} için ilk yorumu sen yap`
                )}
              </p>
            </span>
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 space-y-6">
        {/* Yorum listesi */}
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" /> Yorumlar yükleniyor...
          </div>
        ) : comments.length > 0 ? (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 text-sm break-words">
                    {c.authorName}
                  </span>
                  {c.rating ? <StarRow value={c.rating} size="h-3.5 w-3.5" /> : null}
                </div>
                <p className="mt-1.5 text-slate-700 text-sm leading-relaxed break-words">
                  {c.content}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400 italic">Henüz onaylanmış yorum yok.</p>
        )}
        {/* Yorum formu */}
        <form
          className="rounded-xl border border-slate-200 p-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
        >
          <div>
            <Label className="text-sm">Puanın</Label>
            <div className="mt-1">
              <StarRow value={rating} onChange={setRating} size="h-7 w-7" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="cmt-name" className="text-sm">
                Adın
              </Label>
              <Input
                id="cmt-name"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                required
                maxLength={100}
                placeholder="Ad Soyad"
                className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cmt-email" className="text-sm">
                E-posta (yayınlanmaz)
              </Label>
              <Input
                id="cmt-email"
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                required
                placeholder="ornek@mail.com"
                className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="cmt-content" className="text-sm">
              Yorumun
            </Label>
            <Textarea
              id="cmt-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              maxLength={2000}
              placeholder="Bu hesaplama aracı hakkındaki düşüncelerin..."
              className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 resize-none rounded-lg"
            />
          </div>
          {submit.isSuccess && (
            <p className="text-sm text-green-600 font-medium">
              Teşekkürler! Yorumun onaylandıktan sonra yayınlanacak.
            </p>
          )}
          {submit.isError && (
            <p className="text-sm text-red-600 font-medium">
              Yorum gönderilemedi. Lütfen tekrar dene.
            </p>
          )}
          <Button
            type="submit"
            disabled={submit.isPending}
            className="rounded-lg text-white bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:via-purple-700 hover:to-indigo-700"
          >
            {submit.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Gönderiliyor...
              </>
            ) : (
              'Yorum Gönder'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
