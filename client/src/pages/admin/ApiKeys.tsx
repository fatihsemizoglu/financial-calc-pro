import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { KeyRound, Plus, Trash2, Copy, Check, AlertTriangle } from 'lucide-react';
import { db, type ApiKeyInfo } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const QUERY_KEY = ['/api/admin/api-keys'];

function formatDate(iso: string | null): string {
  if (!iso) return 'Hiç kullanılmadı';
  try {
    return new Date(iso).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export default function AdminApiKeys() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => db.apiKeys.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: (payload: { name: string; notes?: string }) => db.apiKeys.create(payload),
    onSuccess: (res) => {
      invalidate();
      setCreatedKey(res.key);
      setCopied(false);
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Anahtar oluşturulamadı', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ApiKeyInfo> }) =>
      db.apiKeys.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Anahtar güncellendi' });
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Anahtar güncellenemedi', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => db.apiKeys.remove(id),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Anahtar silindi' });
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Anahtar silinemedi', variant: 'destructive' }),
  });

  function openCreate() {
    setName('');
    setNotes('');
    setCreatedKey(null);
    setCreateOpen(true);
  }

  function closeCreate() {
    setCreateOpen(false);
    setCreatedKey(null);
    setName('');
    setNotes('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Hata', description: 'Anahtar adı zorunludur', variant: 'destructive' });
      return;
    }
    createMutation.mutate({ name: name.trim(), notes: notes.trim() || undefined });
  }

  async function copyKey() {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      setCopied(true);
    } catch {
      toast({ title: 'Kopyalanamadı', variant: 'destructive' });
    }
  }

  const keys = data?.keys ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-amber-500/20">
            <KeyRound className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">API Anahtarları</h1>
            <p className="text-sm text-slate-500">
              Kamuya Açık API (<code className="text-xs">/api/public/*</code>) için X-API-Key
              anahtarlarını yönetin. Anahtarın tamamı yalnızca oluşturulurken gösterilir.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" /> Yeni Anahtar
        </Button>
      </div>

      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-5 w-5 text-amber-500" />
            Anahtarlar ({keys.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-slate-400">Yükleniyor…</p>
          ) : keys.length === 0 ? (
            <p className="text-sm text-slate-400">Henüz anahtar yok.</p>
          ) : (
            <div className="space-y-3">
              {keys.map((k) => (
                <div
                  key={k.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-800">{k.name}</span>
                      <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                        {k.keyPrefix}…
                      </code>
                      {!k.isActive && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600">
                          Pasif
                        </span>
                      )}
                    </div>
                    {k.notes && <p className="text-sm text-slate-500 mt-1">{k.notes}</p>}
                    <p className="text-xs text-slate-400 mt-2">
                      Son kullanım: {formatDate(k.lastUsedAt)} · Oluşturulma:{' '}
                      {formatDate(k.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={k.isActive}
                        onCheckedChange={(v) =>
                          updateMutation.mutate({ id: k.id, payload: { isActive: v } })
                        }
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-rose-500 hover:text-rose-600"
                      onClick={() => {
                        if (confirm(`"${k.name}" anahtarı silinsin mi? Bu işlem geri alınamaz.`))
                          deleteMutation.mutate(k.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Oluşturma dialog'u — iki aşamalı (form → anahtar gösterimi) */}
      <Dialog open={createOpen} onOpenChange={(open) => !open && closeCreate()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{createdKey ? 'Anahtar Oluşturuldu' : 'Yeni API Anahtarı'}</DialogTitle>
          </DialogHeader>

          {createdKey ? (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Bu anahtarı kaydedin</AlertTitle>
                <AlertDescription>
                  Anahtarın tamamı yalnızca şimdi gösterilir; daha sonra tekrar görüntülenemez.
                  Kaybetmeyin.
                </AlertDescription>
              </Alert>
              <div className="flex items-center gap-2">
                <code className="flex-1 break-all text-sm bg-slate-100 rounded-lg px-3 py-2 font-mono">
                  {createdKey}
                </code>
                <Button variant="outline" size="icon" onClick={copyKey}>
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex justify-end">
                <Button onClick={closeCreate}>Tamam</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="ak-name">Anahtar Adı</Label>
                <Input
                  id="ak-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ör. Mobil Uygulama, Partner X"
                />
              </div>
              <div>
                <Label htmlFor="ak-notes">Not (opsiyonel)</Label>
                <Textarea
                  id="ak-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Bu anahtarın kullanım amacı…"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={closeCreate}>
                  Vazgeç
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Oluşturuluyor…' : 'Oluştur'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
