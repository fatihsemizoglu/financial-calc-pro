import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Scale, Plus, Pencil, Trash2, CalendarDays, ExternalLink } from 'lucide-react';
import { db, type LegalUpdate } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const CATEGORY_LABELS: Record<string, string> = {
  vergi: 'Vergi',
  sgk: 'SGK',
  'asgari-ucret': 'Asgari Ücret',
  diger: 'Diğer',
};

const CATEGORY_COLORS: Record<string, string> = {
  vergi: 'bg-blue-100 text-blue-700',
  sgk: 'bg-violet-100 text-violet-700',
  'asgari-ucret': 'bg-emerald-100 text-emerald-700',
  diger: 'bg-slate-100 text-slate-600',
};

interface FormState {
  title: string;
  description: string;
  category: string;
  effectiveDate: string;
  url: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  category: 'vergi',
  effectiveDate: new Date().toISOString().split('T')[0] ?? '',
  url: '',
  isActive: true,
};

const QUERY_KEY = ['/api/admin/legal-updates'];

export default function AdminLegalUpdates() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LegalUpdate | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => db.legalUpdates.adminListAll(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: (payload: Partial<LegalUpdate>) => db.legalUpdates.create(payload),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Güncelleme oluşturuldu' });
      closeDialog();
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Güncelleme oluşturulamadı', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<LegalUpdate> }) =>
      db.legalUpdates.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Güncelleme kaydedildi' });
      closeDialog();
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Güncelleme kaydedilemedi', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => db.legalUpdates.remove(id),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Güncelleme silindi' });
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Güncelleme silinemedi', variant: 'destructive' }),
  });

  function closeDialog() {
    setDialogOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(u: LegalUpdate) {
    setEditing(u);
    setForm({
      title: u.title,
      description: u.description,
      category: u.category,
      effectiveDate: u.effectiveDate ? (u.effectiveDate.split('T')[0] ?? '') : '',
      url: u.url ?? '',
      isActive: u.isActive,
    });
    setDialogOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      effectiveDate: form.effectiveDate,
      url: form.url.trim() || null,
      isActive: form.isActive,
    };
    if (!payload.title || !payload.description) {
      toast({
        title: 'Hata',
        description: 'Başlık ve açıklama zorunludur',
        variant: 'destructive',
      });
      return;
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const updates = data?.updates ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Scale className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Yasal Güncellemeler</h1>
            <p className="text-sm text-slate-500">
              LegalUpdateBanner'da görünen yasal parametre duyurularını yönetin.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" /> Yeni Güncelleme
        </Button>
      </div>

      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Scale className="h-5 w-5 text-blue-500" />
            Güncellemeler ({updates.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-slate-400">Yükleniyor…</p>
          ) : updates.length === 0 ? (
            <p className="text-sm text-slate-400">Henüz güncelleme yok.</p>
          ) : (
            <div className="space-y-3">
              {updates.map((u) => (
                <div
                  key={u.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-800">{u.title}</span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                          CATEGORY_COLORS[u.category] || CATEGORY_COLORS.diger
                        }`}
                      >
                        {CATEGORY_LABELS[u.category] || u.category}
                      </span>
                      {!u.isActive && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">
                          Pasif
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{u.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {u.effectiveDate ? u.effectiveDate.split('T')[0] : '—'}
                      </span>
                      {u.url && (
                        <a
                          href={u.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-500 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" /> Bağlantı
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(u)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-rose-500 hover:text-rose-600"
                      onClick={() => {
                        if (confirm(`"${u.title}" silinsin mi?`)) deleteMutation.mutate(u.id);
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

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : closeDialog())}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Güncellemeyi Düzenle' : 'Yeni Yasal Güncelleme'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="lu-title">Başlık</Label>
              <Input
                id="lu-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Ör. 2026 Asgari Ücret Güncellemesi"
              />
            </div>
            <div>
              <Label htmlFor="lu-desc">Açıklama</Label>
              <Textarea
                id="lu-desc"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kategori</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="lu-date">Yürürlük Tarihi</Label>
                <Input
                  id="lu-date"
                  type="date"
                  value={form.effectiveDate}
                  onChange={(e) => setForm((f) => ({ ...f, effectiveDate: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="lu-url">Bağlantı (opsiyonel)</Label>
              <Input
                id="lu-url"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                placeholder="https://…"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="lu-active"
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
              <Label htmlFor="lu-active">Yayında</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Vazgeç
              </Button>
              <Button type="submit">{editing ? 'Kaydet' : 'Oluştur'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
