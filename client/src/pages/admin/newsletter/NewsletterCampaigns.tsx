import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Send, Plus, Search, SearchX, Clock, Play, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Campaign {
  id: string;
  title: string;
  subject: string;
  html_template: string;
  plain_text: string | null;
  category: string | null;
  tags: string[] | null;
  status: string;
  scheduled_at: string | null;
  sent_at: string | null;
  createdAt: string;
}

const EMPTY_FORM = {
  title: '',
  subject: '',
  html_template: '',
  plain_text: '',
  category: '',
  scheduled_at: '',
};

export function NewsletterCampaigns() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: queryKeys.newsletter.campaigns,
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/newsletter/campaigns');
      return (res.data || []) as Campaign[];
    },
  });

  const displayed = (campaigns || [])
    .filter((c) => statusFilter === 'all' || c.status === statusFilter)
    .filter(
      (c) =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.subject.toLowerCase().includes(searchTerm.toLowerCase()),
    );

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Campaign>) =>
      apiRequest('POST', '/api/newsletter/campaigns', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/newsletter/campaigns'] });
      toast({ title: 'Kampanya oluşturuldu' });
      setDialogOpen(false);
      setFormData(EMPTY_FORM);
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Kampanya oluşturulamadı',
        variant: 'destructive',
      });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest('POST', `/api/newsletter/campaigns/${id}/send`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/newsletter/campaigns'] });
      toast({ title: 'Kampanya gönderiliyor...' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Kampanya gönderilemedi',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.subject.trim() || !formData.html_template.trim())
      return;
    const payload: Record<string, any> = {
      title: formData.title.trim(),
      subject: formData.subject.trim(),
      html_template: formData.html_template.trim(),
    };
    if (formData.plain_text.trim()) payload.plain_text = formData.plain_text.trim();
    if (formData.category.trim()) payload.category = formData.category.trim();
    if (formData.scheduled_at) payload.scheduled_at = formData.scheduled_at;
    createMutation.mutate(payload);
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-slate-100 text-slate-700 hover:bg-slate-100',
      scheduled: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
      sending: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
      sent: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100',
      failed: 'bg-red-100 text-red-700 hover:bg-red-100',
    };
    const labels: Record<string, string> = {
      draft: 'Taslak',
      scheduled: 'Planlandı',
      sending: 'Gönderiliyor',
      sent: 'Gönderildi',
      failed: 'Başarısız',
    };
    return (
      <Badge className={styles[status] || 'bg-slate-100 text-slate-700'}>
        {labels[status] || status}
      </Badge>
    );
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setDialogOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-violet-500/5 overflow-hidden">
        <CardHeader className="pb-2 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg shadow-violet-500/20">
                <Send className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Kampanyalar</CardTitle>
                <CardDescription>E-posta kampanyalarını oluşturun ve yönetin</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="draft">Taslak</SelectItem>
                  <SelectItem value="scheduled">Planlanmış</SelectItem>
                  <SelectItem value="sent">Gönderilmiş</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Kampanya ara..."
                  className="pl-9 w-48 rounded-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Yeni Kampanya
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : displayed.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-medium">Başlık</th>
                    <th className="pb-3 font-medium">Konu</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Oluşturulma</th>
                    <th className="pb-3 font-medium text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayed.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3">
                        <span className="font-medium text-slate-900">{campaign.title}</span>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-slate-600 line-clamp-1 max-w-[250px] inline-block">
                          {campaign.subject}
                        </span>
                      </td>
                      <td className="py-3">{statusBadge(campaign.status)}</td>
                      <td className="py-3">
                        <span className="text-sm text-slate-500">
                          {new Date(campaign.createdAt).toLocaleDateString('tr-TR')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {campaign.status === 'draft' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              if (confirm('Bu kampanyayı göndermek istediğinize emin misiniz?')) {
                                sendMutation.mutate(campaign.id);
                              }
                            }}
                            disabled={sendMutation.isPending}
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          >
                            <Play className="h-3.5 w-3.5 mr-1" />
                            Gönder
                          </Button>
                        )}
                        {campaign.status === 'sending' && (
                          <Badge variant="secondary" className="gap-1">
                            <Clock className="h-3 w-3 animate-spin" />
                            Gönderiliyor
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <SearchX className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">
                {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz kampanya yok'}
              </p>
              <Button variant="outline" className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                İlk Kampanyayı Oluştur
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Campaign Create Dialog — CalcForm design */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) resetForm();
        }}
      >
        <DialogContent
          className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden"
          aria-labelledby="campaign-dialog-title"
        >
          <DialogTitle id="campaign-dialog-title" className="sr-only">
            Yeni Kampanya
          </DialogTitle>
          <DialogDescription className="sr-only">
            Yeni bir e-posta kampanyası oluşturun
          </DialogDescription>

          {/* Fixed Gradient Header */}
          <div className="relative flex-shrink-0 bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-6 text-white">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
            <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-br from-violet-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="p-3 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20"
                >
                  <Send className="h-7 w-7 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                    Yeni Kampanya
                  </h2>
                  <p className="text-violet-200/80 text-sm">E-posta kampanyası bilgilerini girin</p>
                </div>
              </div>
              <button
                onClick={resetForm}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 group"
                aria-label="Kapat"
              >
                <X className="h-5 w-5 text-white/80 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <form
              id="campaign-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="title">Kampanya Başlığı *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Kampanyanız için bir başlık"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">E-posta Konusu *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                  placeholder="Abonelere gönderilecek e-posta konu satırı"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="html_template">HTML Şablon *</Label>
                <Textarea
                  id="html_template"
                  placeholder="<h1>Merhaba!</h1><p>İçerik buraya...</p>"
                  className="min-h-[250px] font-mono text-sm bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                  value={formData.html_template}
                  onChange={(e) => setFormData({ ...formData, html_template: e.target.value })}
                  required
                />
                <p className="text-xs text-slate-500">
                  E-posta içeriği için HTML formatında şablon hazırlayın
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plain_text">Düz Metin</Label>
                  <Textarea
                    id="plain_text"
                    placeholder="HTML görüntülenemeyen istemciler için düz metin..."
                    className="min-h-[120px] bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                    value={formData.plain_text}
                    onChange={(e) => setFormData({ ...formData, plain_text: e.target.value })}
                  />
                  <p className="text-xs text-slate-500">Opsiyonel</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Kategori</Label>
                    <Input
                      id="category"
                      placeholder="general, tax, update..."
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                    />
                    <p className="text-xs text-slate-500">Opsiyonel</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduled_at">Planlanan Tarih</Label>
                    <Input
                      id="scheduled_at"
                      type="datetime-local"
                      value={formData.scheduled_at}
                      onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                      className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                    />
                    <p className="text-xs text-slate-500">Boş bırakılırsa hemen gönderilir</p>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Fixed Footer Buttons */}
          <div className="flex-shrink-0 border-t border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">Yeni e-posta kampanyası</p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={resetForm}
                  disabled={createMutation.isPending}
                  className="rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-4 w-4 mr-1.5" />
                  İptal
                </Button>
                <Button
                  type="submit"
                  form="campaign-form"
                  disabled={createMutation.isPending}
                  className="rounded-lg text-white bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:via-purple-700 hover:to-indigo-700 shadow-lg shadow-violet-500/20 transition-all"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                      Oluşturuluyor...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-1.5" />
                      Kampanya Oluştur
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
