import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Trash2, Mail, CheckSquare, Square } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Feedback } from '@shared/schema';

// Category display map
const categoryDisplay: Record<string, { label: string; color: string; icon: string }> = {
  genel: { label: 'Genel Soru', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: '💬' },
  yardim: { label: 'Yardım', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: '🆘' },
  oneri: {
    label: 'Öneri',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: '💡',
  },
  istek: {
    label: 'Yeni Hesaplama İsteği',
    color: 'bg-violet-100 text-violet-700 border-violet-200',
    icon: '⭐',
  },
  sikayet: { label: 'Şikayet', color: 'bg-red-100 text-red-700 border-red-200', icon: '⚠️' },
  reklam: {
    label: 'İş Birliği',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: '🤝',
  },
  danismanlik: {
    label: 'Kurumsal Danışmanlık',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: '🏢',
  },
};

// Service category display (for consultancy form sub-categories)
const serviceCategoryDisplay: Record<string, string> = {
  'sirket-kurulusu': 'Şirket Kuruluşu (Şahıs, Limited, A.Ş.)',
  'aylik-mali': 'Aylık Mali Müşavirlik ve Muhasebe Hizmeti',
  'kurumsal-vergi': 'Kurumsal Vergi ve Finansal Danışmanlık',
  birlesme: 'Şirket Birleşmesi, Bölünme ve Satın Alma',
  eticaret: 'E-Ticaret, Teknokent ve Bilişim Hukuku',
  sgk: 'SGK, Bordro ve Teşvik Danışmanlığı',
  diger: 'Diğer / Sadece Bilgi Almak İstiyorum',
};

// Source display map
const sourceDisplay: Record<string, { label: string; icon: string; badge: string }> = {
  iletisim: { label: 'İletişim Formu', icon: '📧', badge: 'bg-blue-100 text-blue-700' },
  hesaplama: { label: 'Hesaplama Sayfası', icon: '🔢', badge: 'bg-violet-100 text-violet-700' },
  blog: { label: 'Blog Sayfası', icon: '📝', badge: 'bg-emerald-100 text-emerald-700' },
  'danismanlik-talep': {
    label: 'Kurumsal Danışmanlık Talebi',
    icon: '🏢',
    badge: 'bg-amber-100 text-amber-700',
  },
};

interface FeedbackListProps {
  feedbacks: Feedback[] | undefined;
  isLoading: boolean;
  onViewDetails: (feedback: Feedback) => void;
  onDelete: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
  deleteMutation: {
    isPending: boolean;
  };
  bulkDeleteMutation: {
    isPending: boolean;
  };
}

export function FeedbackList({
  feedbacks,
  isLoading,
  onViewDetails,
  onDelete,
  onBulkDelete,
  deleteMutation,
  bulkDeleteMutation,
}: FeedbackListProps) {
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleViewDetails = (feedback: Feedback) => {
    setSelectedFeedback(feedback);
    setDetailDialogOpen(true);
    onViewDetails(feedback);
  };

  const handleDeleteSelected = () => {
    if (selectedFeedback) {
      onDelete(selectedFeedback.id);
      setDetailDialogOpen(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === (feedbacks?.length || 0)) {
      setSelectedIds([]);
    } else {
      setSelectedIds(feedbacks?.map((f) => f.id) || []);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`${selectedIds.length} mesajı silmek istediğinizden emin misiniz?`)) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-cyan-500/5 overflow-hidden">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
                  <Mail className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Mesajlar</CardTitle>
                  <CardDescription>{feedbacks?.length || 0} mesaj bulundu</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedIds.length > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                    disabled={bulkDeleteMutation.isPending}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Seçilileri Sil ({selectedIds.length})
                  </Button>
                )}
                <Badge variant="secondary" className="px-3 py-1 bg-cyan-100 text-cyan-700">
                  {feedbacks?.length || 0} Toplam
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <button onClick={toggleSelectAll} className="flex items-center justify-center">
                      {selectedIds.length === (feedbacks?.length || 0) && feedbacks?.length! > 0 ? (
                        <CheckSquare className="h-4 w-4 text-cyan-600" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  </TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Konu</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead>Kaynak</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Yükleniyor...
                    </TableCell>
                  </TableRow>
                ) : feedbacks?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Henüz mesaj yok
                    </TableCell>
                  </TableRow>
                ) : (
                  feedbacks &&
                  feedbacks.map((feedback, index) => {
                    // Handle NULL/undefined category and source
                    const catKey = feedback.category || 'genel';
                    const srcKey = feedback.source || 'iletisim';
                    const catInfo = categoryDisplay[catKey] || categoryDisplay.genel;
                    const srcInfo = sourceDisplay[srcKey] || {
                      label: 'İletişim Formu',
                      icon: '📧',
                      badge: 'bg-slate-100 text-slate-700',
                    };

                    return (
                      <motion.tr
                        key={feedback.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.03 }}
                        className={`${feedback.isRead ? '' : 'bg-yellow-50/50'} ${selectedIds.includes(feedback.id) ? 'bg-cyan-50' : ''}`}
                      >
                        <TableCell>
                          <button
                            onClick={() => toggleSelect(feedback.id)}
                            className="flex items-center justify-center"
                          >
                            {selectedIds.includes(feedback.id) ? (
                              <CheckSquare className="h-4 w-4 text-cyan-600" />
                            ) : (
                              <Square className="h-4 w-4 text-slate-400" />
                            )}
                          </button>
                        </TableCell>
                        <TableCell>
                          {catInfo && (
                            <Badge
                              variant="outline"
                              className={`text-xs font-medium px-2 py-0.5 ${catInfo.color}`}
                            >
                              <span className="mr-1">{catInfo.icon}</span>
                              {catInfo.label}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate font-medium">
                          {feedback.subject}
                        </TableCell>
                        <TableCell className="text-sm">
                          {feedback.phone ? (
                            <a
                              href={`tel:${feedback.phone.replace(/\s/g, '')}`}
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              {feedback.phone}
                            </a>
                          ) : (
                            <span className="text-muted-foreground italic">Belirtilmedi</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div
                            className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full font-medium ${srcInfo.badge}`}
                          >
                            <span>{srcInfo.icon}</span>
                            <span>{srcInfo.label}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {feedback.createdAt &&
                            new Date(feedback.createdAt).toLocaleDateString('tr-TR', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                        </TableCell>
                        <TableCell>
                          {feedback.isRead ? (
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200"
                            >
                              Okundu
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-yellow-50 text-yellow-700 border-yellow-200"
                            >
                              Yeni
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-block"
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetails(feedback)}
                            >
                              Ayrıntılar
                            </Button>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-block"
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDelete(feedback.id)}
                              disabled={deleteMutation.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </motion.div>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-[600px] bg-white">
          <DialogHeader>
            <DialogTitle>Geri Bildirim Ayrıntıları</DialogTitle>
            <DialogDescription>Mesajın tam içeriğini görüntüleyin</DialogDescription>
          </DialogHeader>

          {selectedFeedback && (
            <>
              {(() => {
                const catKey = selectedFeedback.category || 'genel';
                const srcKey = selectedFeedback.source || 'iletisim';
                const catInfoDetail = categoryDisplay[catKey] || categoryDisplay.genel;
                const srcInfoDetail = sourceDisplay[srcKey] || {
                  label: 'İletişim Formu',
                  icon: '📧',
                  badge: 'bg-slate-100 text-slate-700',
                };

                return (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Durum</p>
                      {selectedFeedback.isRead ? (
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-700 border-green-200"
                        >
                          Okundu
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-yellow-50 text-yellow-700 border-yellow-200"
                        >
                          Yeni
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Kategori</p>
                        {catInfoDetail && (
                          <Badge
                            variant="outline"
                            className={`text-sm px-3 py-1.5 ${catInfoDetail.color}`}
                          >
                            <span className="mr-1.5">{catInfoDetail.icon}</span>
                            {catInfoDetail.label}
                          </Badge>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Kaynak</p>
                        <div
                          className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full font-medium ${srcInfoDetail.badge}`}
                        >
                          <span className="text-base">{srcInfoDetail.icon}</span>
                          <span>{srcInfoDetail.label}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Ad Soyad</p>
                        <p className="text-base">{selectedFeedback.name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Telefon</p>
                        <p className="text-base break-all">
                          {selectedFeedback.phone ? (
                            <a
                              href={`tel:${selectedFeedback.phone.replace(/\s/g, '')}`}
                              className="text-emerald-600 hover:underline"
                            >
                              {selectedFeedback.phone}
                            </a>
                          ) : (
                            <span className="text-muted-foreground italic">Belirtilmedi</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">E-posta</p>
                      <p className="text-base break-all">
                        {selectedFeedback.email ? (
                          <a
                            href={`mailto:${selectedFeedback.email}`}
                            className="text-emerald-600 hover:underline"
                          >
                            {selectedFeedback.email}
                          </a>
                        ) : (
                          <span className="text-muted-foreground italic">Belirtilmedi</span>
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {selectedFeedback.source === 'danismanlik-talep'
                          ? 'Hizmet Kategorisi'
                          : 'Konu'}
                      </p>
                      <p className="text-base">
                        {selectedFeedback.source === 'danismanlik-talep' &&
                        serviceCategoryDisplay[selectedFeedback.subject]
                          ? serviceCategoryDisplay[selectedFeedback.subject]
                          : selectedFeedback.subject}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Tarih</p>
                      <p className="text-base">
                        {selectedFeedback.createdAt &&
                          new Date(selectedFeedback.createdAt).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Mesaj</p>
                      <div className="bg-muted p-4 rounded-lg mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap">
                        {selectedFeedback.message}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              Kapat
            </Button>
            {selectedFeedback && (
              <Button variant="destructive" onClick={handleDeleteSelected}>
                <Trash2 className="h-4 w-4 mr-2" />
                Sil
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
