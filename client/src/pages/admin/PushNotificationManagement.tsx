import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Bell, BellRing, Send, Globe, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface NotificationPayload {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  category?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
  userId?: string;
}

const CATEGORIES = [
  { value: 'general', label: 'Genel', hint: 'Tüm abonelere gider' },
  {
    value: 'update',
    label: 'Güncelleme',
    hint: 'Hesaplama/Yasal/Blog güncellemesi kapatanlara gitmez',
  },
  {
    value: 'promotion',
    label: 'Promosyon',
    hint: '"Kampanya & Duyurular" kapalı olanlara gitmez',
  },
  {
    value: 'reminder',
    label: 'Hatırlatma',
    hint: '"Vergi Hatırlatıcıları" kapalı olanlara gitmez',
  },
  { value: 'alert', label: 'Uyarı', hint: 'Tüm abonelere gider' },
];

export default function PushNotificationManagement() {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('general');
  const [tag, setTag] = useState('');
  const [sendToAll, setSendToAll] = useState(true);

  const { data: health } = useQuery<{ pushEnabled: boolean; vapidConfigured: boolean }>({
    queryKey: ['/api/notifications/health'],
  });

  const sendMutation = useMutation({
    mutationFn: async (payload: NotificationPayload) =>
      apiRequest('POST', '/api/notifications/send', payload),
    onSuccess: (data: any) => {
      const sent = data?.sent ?? 0;
      const skipped = (data?.skippedCategory ?? 0) + (data?.skippedQuietHours ?? 0);
      toast({
        title: 'Bildirim gönderildi',
        description:
          skipped > 0
            ? `${sent} cihaza ulaştı, ${skipped} abone tercihleri (kategori/sessiz saat) nedeniyle atlandı.`
            : `${sent} cihaza başarıyla iletildi.`,
      });
      setTitle('');
      setBody('');
      setUrl('');
      setTag('');
      setCategory('general');
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Bildirim gönderilemedi',
        variant: 'destructive',
      });
    },
  });

  const handleSend = () => {
    if (!title.trim() || !body.trim()) return;
    const payload: NotificationPayload = {
      title: title.trim(),
      body: body.trim(),
      category,
    };
    if (url.trim()) payload.url = url.trim();
    if (tag.trim()) payload.tag = tag.trim();
    if (!sendToAll) payload.userId = '';
    sendMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Bell className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Push Bildirim Gönder</h1>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              {health?.pushEnabled ? (
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">Push Aktif</Badge>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  Push Devre Dışı
                </Badge>
              )}
              {health?.vapidConfigured ? 'VAPID yapılandırılmış' : 'VAPID yapılandırılmamış'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BellRing className="h-5 w-5 text-blue-500" />
                Bildirim Oluştur
              </CardTitle>
              <CardDescription>Yeni bir push bildirimi oluşturun ve gönderin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Başlık</label>
                <Input
                  placeholder="Bildirim başlığı"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">İçerik</label>
                <Textarea
                  placeholder="Bildirim mesajı"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Kategori</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-400">
                    {CATEGORIES.find((c) => c.value === category)?.hint}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Etiket (opsiyonel)</label>
                  <Input
                    placeholder="ör: yeni-ozellik"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">URL (opsiyonel)</label>
                <Input
                  placeholder="ör: /hesaplama/kredi"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="sendToAll"
                  checked={sendToAll}
                  onChange={(e) => setSendToAll(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <label htmlFor="sendToAll" className="text-sm text-slate-700">
                  Tüm kullanıcılara gönder
                </label>
              </div>
              <Button
                onClick={handleSend}
                disabled={sendMutation.isPending || !title.trim() || !body.trim()}
                className="w-full gap-2"
              >
                <Send className="h-4 w-4" />
                {sendMutation.isPending ? 'Gönderiliyor...' : 'Bildirimi Gönder'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-4"
        >
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-500" />
                Önizleme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-900 rounded-2xl p-6 max-w-sm mx-auto">
                <div className="bg-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-500 rounded-lg shrink-0">
                      <Bell className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {title || 'Bildirim Başlığı'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {body || 'Bildirim içeriği burada görünecek...'}
                      </p>
                    </div>
                  </div>
                  {tag && (
                    <Badge variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-slate-500" />
                Servis Durumu
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Push Servisi</span>
                  <Badge
                    className={
                      health?.pushEnabled
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }
                  >
                    {health?.pushEnabled ? 'Aktif' : 'Pasif'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">VAPID Yapılandırması</span>
                  <Badge
                    className={
                      health?.vapidConfigured
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }
                  >
                    {health?.vapidConfigured ? 'Yapılandırılmış' : 'Eksik'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
