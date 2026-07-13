import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Users, Search, SearchX, Mail, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { PaginationControls } from '@/pages/admin/dashboard/PaginationControls';

interface Subscriber {
  id: string;
  email: string;
  active: boolean;
  source: string | null;
  tags: string[] | null;
  createdAt: string;
  unsubscribed_at: string | null;
  unsubscribe_token: string;
}

interface SubscribersResponse {
  data: Subscriber[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function NewsletterSubscribers() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState<Subscriber | null>(null);
  const [tagInput, setTagInput] = useState('');

  const { data: result, isLoading } = useQuery<SubscribersResponse>({
    queryKey: [...queryKeys.newsletter.subscribers, currentPage, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: '15',
      });
      if (searchTerm) params.set('search', searchTerm);
      const res = await apiRequest('GET', `/api/newsletter/subscribers?${params}`);
      return res.json();
    },
  });

  const subscribers = result?.data || [];
  const pagination = result?.pagination;
  const totalPages = pagination?.totalPages || 1;

  const updateTagsMutation = useMutation({
    mutationFn: async ({ id, tags }: { id: string; tags: string[] }) =>
      apiRequest('PATCH', `/api/newsletter/subscribers/${id}/tags`, { tags }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.newsletter.subscribers });
      toast({ title: 'Etiketler güncellendi' });
      setTagDialogOpen(false);
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Etiketler güncellenemedi',
        variant: 'destructive',
      });
    },
  });

  const openTagDialog = (sub: Subscriber) => {
    setSelectedSub(sub);
    setTagInput('');
    setTagDialogOpen(true);
  };

  const handleAddTag = () => {
    if (!selectedSub || !tagInput.trim()) return;
    const currentTags = selectedSub.tags || [];
    if (currentTags.includes(tagInput.trim())) return;
    const newTags = [...currentTags, tagInput.trim()];
    setSelectedSub({ ...selectedSub, tags: newTags });
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    if (!selectedSub) return;
    const newTags = (selectedSub.tags || []).filter((t) => t !== tag);
    setSelectedSub({ ...selectedSub, tags: newTags });
  };

  const handleSaveTags = () => {
    if (!selectedSub) return;
    updateTagsMutation.mutate({ id: selectedSub.id, tags: selectedSub.tags || [] });
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const activeCount = subscribers?.filter((s) => s.active && !s.unsubscribed_at).length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-blue-500/5 overflow-hidden">
        <CardHeader className="pb-2 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Aboneler</CardTitle>
                <CardDescription>{pagination?.total || 0} toplam abone</CardDescription>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="E-posta ara..."
                className="pl-9 w-64 rounded-lg"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : subscribers.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                      <th className="pb-3 font-medium">E-posta</th>
                      <th className="pb-3 font-medium">Durum</th>
                      <th className="pb-3 font-medium">Kaynak</th>
                      <th className="pb-3 font-medium">Etiketler</th>
                      <th className="pb-3 font-medium">Kayıt Tarihi</th>
                      <th className="pb-3 font-medium text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-slate-400" />
                            <span className="font-medium text-slate-900">{sub.email}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          {sub.active && !sub.unsubscribed_at ? (
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                              Aktif
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Abonelik İptal</Badge>
                          )}
                        </td>
                        <td className="py-3">
                          <span className="text-sm text-slate-600">{sub.source || '—'}</span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1 flex-wrap max-w-[200px]">
                            {sub.tags && sub.tags.length > 0 ? (
                              sub.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                            {(sub.tags?.length || 0) > 3 && (
                              <span className="text-xs text-slate-400">
                                +{sub.tags!.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="text-sm text-slate-500">
                            {new Date(sub.createdAt).toLocaleDateString('tr-TR')}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openTagDialog(sub)}
                            className="text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                          >
                            <Tag className="h-3.5 w-3.5 mr-1" />
                            Etiketler
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          ) : (
            <div className="text-center py-12">
              {searchTerm ? (
                <SearchX className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              ) : (
                <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              )}
              <p className="text-slate-500 font-medium">
                {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz abone yok'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Etiket Düzenle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-slate-600">
              <strong>{selectedSub?.email}</strong> için etiketler
            </p>
            <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-lg">
              {selectedSub?.tags?.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  {tag}
                  <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-500">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {(!selectedSub?.tags || selectedSub.tags.length === 0) && (
                <span className="text-sm text-slate-400">Henüz etiket yok</span>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Yeni etiket ekle..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
              />
              <Button variant="outline" onClick={handleAddTag}>
                Ekle
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTagDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSaveTags} disabled={updateTagsMutation.isPending}>
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
