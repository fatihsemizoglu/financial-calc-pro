import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Calendar, Send, AlertTriangle, RefreshCw, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TaxReminder {
  id: string;
  name: string;
  dueDate: string;
  description: string;
  daysUntilDue: number;
  category: string;
}

export function NewsletterTaxReminders() {
  const { toast } = useToast();

  const { data: reminders, isLoading } = useQuery<TaxReminder[]>({
    queryKey: queryKeys.newsletter.taxReminders,
  });

  const { data: calendar } = useQuery<{ calendar: any[]; upcoming: any[] }>({
    queryKey: queryKeys.newsletter.taxCalendar,
  });

  const processMutation = useMutation({
    mutationFn: async () => apiRequest('POST', '/api/newsletter/tax-reminders/process', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/newsletter/tax-reminders'] });
      toast({ title: 'Vergi hatırlatmaları tetiklendi' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Hatırlatmalar tetiklenemedi',
        variant: 'destructive',
      });
    },
  });

  const getUrgencyColor = (days: number) => {
    if (days <= 7) return 'text-red-600 bg-red-50 border-red-200';
    if (days <= 30) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  const getUrgencyLabel = (days: number) => {
    if (days <= 0) return 'Gecikmiş!';
    if (days <= 7) return `${days} gün kaldı`;
    if (days <= 30) return `${days} gün kaldı`;
    return `${days} gün kaldı`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Vergi Hatırlatmaları</h2>
            <p className="text-sm text-slate-500">Yaklaşan vergi tarihleri ve hatırlatmalar</p>
          </div>
        </div>
        <Button
          onClick={() => processMutation.mutate()}
          disabled={processMutation.isPending}
          className="gap-2"
        >
          <Send className="h-4 w-4" />
          {processMutation.isPending ? 'Tetikleniyor...' : 'Hatırlatmaları Tetikle'}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : reminders && reminders.length > 0 ? (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Yaklaşan Vergi Tarihleri (60 gün)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-medium">Vergi / Beyanname</th>
                    <th className="pb-3 font-medium">Açıklama</th>
                    <th className="pb-3 font-medium">Kategori</th>
                    <th className="pb-3 font-medium">Son Tarih</th>
                    <th className="pb-3 font-medium">Kalan Süre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reminders.map((reminder, idx) => (
                    <motion.tr
                      key={reminder.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3">
                        <span className="font-medium text-slate-900">{reminder.name}</span>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-slate-600 line-clamp-1 max-w-[300px] inline-block">
                          {reminder.description}
                        </span>
                      </td>
                      <td className="py-3">
                        <Badge variant="outline">{reminder.category}</Badge>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-slate-500">
                          {new Date(reminder.dueDate).toLocaleDateString('tr-TR')}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(reminder.daysUntilDue)}`}
                        >
                          {reminder.daysUntilDue <= 0 ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <CalendarDays className="h-3 w-3" />
                          )}
                          {getUrgencyLabel(reminder.daysUntilDue)}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Yaklaşan vergi tarihi bulunamadı</p>
          </CardContent>
        </Card>
      )}

      {calendar?.calendar && calendar.calendar.length > 0 && (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-slate-500" />
              Vergi Takvimi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-medium">Dönem</th>
                    <th className="pb-3 font-medium">Beyanname</th>
                    <th className="pb-3 font-medium">Son Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calendar.calendar.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2 text-sm text-slate-700">{item.period}</td>
                      <td className="py-2 text-sm text-slate-700">{item.name}</td>
                      <td className="py-2 text-sm text-slate-500">
                        {item.dueDate ? new Date(item.dueDate).toLocaleDateString('tr-TR') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
