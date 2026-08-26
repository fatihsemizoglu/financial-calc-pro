import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Landmark, Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { db, type BankOffer } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

/**
 * Admin — Banka Teklifleri yönetimi (gelir modeli).
 * Kredi/mevduat ürünleri için oran + affiliate link CRUD'u.
 */

const PRODUCT_LABELS: Record<string, string> = {
  ihtiyac: 'İhtiyaç Kredisi',
  konut: 'Konut Kredisi',
  tasit: 'Taşıt Kredisi',
  mevduat: 'Mevduat Faizi',
};

interface OfferFormState {
  bankName: string;
  productType: string;
  interestRate: string;
  maxTermMonths: string;
  note: string;
  affiliateUrl: string;
  isActive: boolean;
  sortOrder: string;
}

const EMPTY_FORM: OfferFormState = {
  bankName: '',
  productType: 'ihtiyac',
  interestRate: '',
  maxTermMonths: '',
  note: '',
  affiliateUrl: '',
  isActive: true,
  sortOrder: '100',
};

export default function AdminBankOffers() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BankOffer | null>(null);
  const [form, setForm] = useState<OfferFormState>(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ['/api/admin/bank-offers'],
    queryFn: () => db.bankOffers.adminListAll(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['/api/admin/bank-offers'] });

  const createMutation = useMutation({
    mutationFn: (data: Partial<BankOffer>) => db.bankOffers.create(data),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Teklif oluşturuldu' });
      closeDialog();
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Teklif oluşturulamadı', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BankOffer> }) =>
      db.bankOffers.update(id, data),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Teklif güncellendi' });
      closeDialog();
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Teklif güncellenemedi', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => db.bankOffers.remove(id),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Teklif silindi' });
    },
    onError: () =>
      toast({ title: 'Hata', description: 'Teklif silinemedi', variant: 'destructive' }),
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

  function openEdit(offer: BankOffer) {
    setEditing(offer);
    setForm({
      bankName: offer.bankName,
      productType: offer.productType,
      interestRate: String(offer.interestRate),
      maxTermMonths: offer.maxTermMonths != null ? String(offer.maxTermMonths) : '',
      note: offer.note ?? '',
      affiliateUrl: offer.affiliateUrl ?? '',
      isActive: offer.isActive,
      sortOrder: String(offer.sortOrder ?? 100),
    });
    setDialogOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      bankName: form.bankName.trim(),
      productType: form.productType,
      interestRate: parseFloat(form.interestRate),
      maxTermMonths: form.maxTermMonths ? parseInt(form.maxTermMonths) : null,
      note: form.note.trim() || null,
      affiliateUrl: form.affiliateUrl.trim() || null,
      isActive: form.isActive,
      sortOrder: parseInt(form.sortOrder) || 100,
    };
    if (!payload.bankName || isNaN(payload.interestRate)) {
      toast({ title: 'Hata', description: 'Banka adı ve oran zorunludur', variant: 'destructive' });
      return;
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const offers = data?.offers ?? [];
  const grouped = offers.reduce<Record<string, BankOffer[]>>((acc, o) => {
    (acc[o.productType] ??= []).push(o);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Landmark className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Banka Teklifleri</h1>
            <p className="text-sm text-slate-500">
              Hesaplama sonuçlarında gösterilen güncel oranlar ve başvuru linkleri
            </p>
          </div>
        </div>
        <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="mr-2 h-4 w-4" /> Yeni Teklif
        </Button>
      </div>

      {isLoading ? (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
          <CardContent className="p-8 text-center text-slate-500">Yükleniyor...</CardContent>
        </Card>
      ) : offers.length === 0 ? (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
          <CardContent className="p-10 text-center text-slate-500">
            Henüz teklif yok. "Yeni Teklif" ile ilk oranı ekleyin.
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([product, list]) => (
          <Card key={product} className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{PRODUCT_LABELS[product] ?? product}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-100">
                {list.map((offer) => (
                  <div key={offer.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="font-semibold text-slate-900 w-40 truncate">
                      {offer.bankName}
                    </span>
                    <span className="text-blue-700 font-bold tabular-nums">
                      %
                      {offer.interestRate.toLocaleString('tr-TR', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <span className="text-xs text-slate-500 hidden md:inline truncate flex-1">
                      {offer.note || '—'}
                    </span>
                    {!offer.isActive && (
                      <span className="text-[10px] bg-red-50 text-red-600 border border-red-200 rounded-full px-2 py-0.5">
                        pasif
                      </span>
                    )}
                    {offer.affiliateUrl && (
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    )}
                    <div className="ml-auto flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(offer)}
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm(`"${offer.bankName}" teklifi silinsin mi?`)) {
                            deleteMutation.mutate(offer.id);
                          }
                        }}
                        aria-label="Sil"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="sm:max-w-[520px] bg-white">
          <DialogHeader>
            <DialogTitle>{editing ? 'Teklifi Düzenle' : 'Yeni Teklif'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="bo-bank">Banka Adı *</Label>
                <Input
                  id="bo-bank"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  placeholder="Örnek Banka"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bo-product">Ürün *</Label>
                <select
                  id="bo-product"
                  value={form.productType}
                  onChange={(e) => setForm({ ...form, productType: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                >
                  {Object.entries(PRODUCT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bo-rate">Yıllık Oran (%) *</Label>
                <Input
                  id="bo-rate"
                  type="number"
                  step="0.01"
                  value={form.interestRate}
                  onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
                  placeholder="42.50"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bo-term">Azami Vade (ay)</Label>
                <Input
                  id="bo-term"
                  type="number"
                  min="1"
                  value={form.maxTermMonths}
                  onChange={(e) => setForm({ ...form, maxTermMonths: e.target.value })}
                  placeholder="36"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bo-note">Kampanya Notu</Label>
              <Input
                id="bo-note"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="İlk 3 ay %10 indirim"
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bo-url">Başvuru Linki (affiliate)</Label>
              <Input
                id="bo-url"
                type="url"
                value={form.affiliateUrl}
                onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
                placeholder="https://bank.example/basvuru?ref=fcpro"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch
                  id="bo-active"
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
                <Label htmlFor="bo-active">Aktif</Label>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="bo-sort" className="text-xs text-slate-500">
                  Sıra
                </Label>
                <Input
                  id="bo-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  className="w-20"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeDialog} className="flex-1">
                İptal
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editing ? 'Güncelle' : 'Oluştur'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
