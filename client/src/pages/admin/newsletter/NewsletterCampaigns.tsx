import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import {
  Send,
  Plus,
  Search,
  SearchX,
  Mail,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  Play,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
                  {displayed.map((campaign, idx) => (
                    <motion.tr
                      key={campaign.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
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
                    </motion.tr>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Kampanya</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Başlık</label>
              <Input
                placeholder="Kampanya başlığı"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">E-posta Konusu</label>
              <Input
                placeholder="E-posta konu satırı"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">HTML Şablon</label>
              <Textarea
                placeholder="<h1>Merhaba!</h1>"
                className="min-h-[200px] font-mono text-sm"
                value={formData.html_template}
                onChange={(e) => setFormData({ ...formData, html_template: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Düz Metin (opsiyonel)</label>
                <Textarea
                  placeholder="Düz metin versiyonu..."
                  value={formData.plain_text}
                  onChange={(e) => setFormData({ ...formData, plain_text: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Kategori (opsiyonel)</label>
                <Input
                  placeholder="Kategori"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
                <label className="text-sm font-medium mt-4 block">
                  Planlanan Tarih (opsiyonel)
                </label>
                <Input
                  type="datetime-local"
                  value={formData.scheduled_at}
                  onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialogOpen(false);
                setFormData(EMPTY_FORM);
              }}
            >
              İptal
            </Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Oluşturuluyor...' : 'Kampanya Oluştur'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
