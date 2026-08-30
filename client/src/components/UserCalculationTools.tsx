import { useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, History, Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { db, type UserHistoryEntry } from '@/lib/api';

interface UserCalculationToolsProps {
  calculationId: string;
  calculationTitle: string;
  inputs: Record<string, string>;
  /** null = henüz hesaplama yapılmadı */
  results: Record<string, string | number> | null;
}

/**
 * Favori kalp butonu + "bu hesaplayıcıdaki son hesaplamalarım" kartı.
 * Giriş yapmamış kullanıcılara hiçbir şey render etmez.
 * Hesaplama sonucu üretilince geçmişe otomatik kaydeder.
 */
export function UserCalculationTools({
  calculationId,
  calculationTitle,
  inputs,
  results,
}: UserCalculationToolsProps) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const lastSavedRef = useRef<string>('');

  const favoritesQuery = useQuery({
    queryKey: ['user-favorites'],
    queryFn: () => db.userData.favorites.list(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const historyQuery = useQuery({
    queryKey: ['user-history', calculationId],
    queryFn: () => db.userData.history.list(calculationId, 5),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const toggleFavorite = useMutation({
    mutationFn: () => db.userData.favorites.toggle(calculationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user-favorites'] }),
  });

  const saveHistory = useMutation({
    mutationFn: () =>
      db.userData.history.save({
        calculationId,
        inputs,
        results: results ?? undefined,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user-history', calculationId] }),
  });

  const removeHistory = useMutation({
    mutationFn: (id: string) => db.userData.history.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user-history', calculationId] }),
  });

  // Sonuç üretilince otomatik kaydet (aynı içeriği tekrar kaydetmemek için
  // son kaydedilen payload'ın imzası ile karşılaştırılır).
  useEffect(() => {
    if (!isAuthenticated || !results || Object.keys(results).length === 0) return;
    const signature = JSON.stringify({ inputs, results });
    if (signature === lastSavedRef.current) return;
    lastSavedRef.current = signature;
    saveHistory.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, results]);

  if (!isAuthenticated) return null;

  const isFavorite = (favoritesQuery.data?.favorites || []).some(
    (f) => f.calculationId === calculationId,
  );
  const history: UserHistoryEntry[] = historyQuery.data?.history || [];

  return (
    <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
      <div className="h-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500" />
      <CardHeader className="pb-3">
        <CardTitle className="flex min-w-0 flex-wrap items-center justify-between gap-3 text-lg sm:text-xl">
          <span className="flex min-w-0 items-center gap-3">
            <span className="p-2.5 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl">
              <History className="h-6 w-6 text-white" />
            </span>
            <span className="text-slate-900 break-words">Hesap Geçmişim</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleFavorite.mutate()}
            disabled={toggleFavorite.isPending}
            className={`rounded-full transition-colors ${
              isFavorite
                ? 'border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100'
                : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            {toggleFavorite.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Heart
                className={`h-4 w-4 mr-1.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
              />
            )}
            {isFavorite ? 'Favorilerimde' : 'Favorilere Ekle'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        {historyQuery.isLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400 py-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Yükleniyor...
          </div>
        ) : history.length === 0 ? (
          <p className="text-sm text-slate-400 italic">
            Bu hesaplayıcıda henüz kayıtlı hesaplamanız yok. Bir hesaplama yaptığınızda sonucunuz
            burada saklanır.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2"
              >
                <div className="min-w-0 text-sm">
                  <span className="font-medium text-slate-700">
                    {new Date(entry.createdAt).toLocaleString('tr-TR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {entry.results && (
                    <span className="ml-2 text-slate-500 truncate">
                      {Object.entries(entry.results)
                        .slice(0, 2)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeHistory.mutate(entry.id)}
                  disabled={removeHistory.isPending}
                  className="h-7 px-2 text-slate-400 hover:text-red-600 flex-shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
