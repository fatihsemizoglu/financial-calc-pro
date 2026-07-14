import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  Eye,
  EyeOff,
  SearchX,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PaginationControls } from '@/pages/admin/dashboard/PaginationControls';

export interface StoryListItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  link?: string;
  storyType: 'custom' | 'featured-calculator';
  calculatorId?: string;
  orderIndex: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoriesListProps {
  stories: StoryListItem[] | undefined;
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onEdit: (story: StoryListItem) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onMoveUp: (story: StoryListItem) => void;
  onMoveDown: (story: StoryListItem) => void;
}

const ITEMS_PER_PAGE = 10;

export function StoriesList({
  stories,
  isLoading,
  searchTerm,
  onSearchChange,
  onEdit,
  onDelete,
  onToggleActive,
  onMoveUp,
  onMoveDown,
}: StoriesListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = (stories || [])
    .filter(
      (s) =>
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-rose-500/5 overflow-hidden">
        <CardHeader className="pb-2 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl shadow-lg shadow-rose-500/20">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Hikayeler</CardTitle>
                <CardDescription>
                  Anasayfada üst kısımda gösterilecek hikayeleri yönetin
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Hikaye ara..."
                  className="pl-9 w-64 rounded-lg"
                  value={searchTerm}
                  onChange={(e) => {
                    setCurrentPage(1);
                    onSearchChange(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white"
                >
                  <div className="h-10 w-10 bg-slate-200 rounded-md"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-2 bg-slate-200 rounded w-1/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : paginated.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                      <th className="pb-3 font-medium w-12">#</th>
                      <th className="pb-3 font-medium w-16">Resim</th>
                      <th className="pb-3 font-medium">Başlık</th>
                      <th className="pb-3 font-medium">Tür</th>
                      <th className="pb-3 font-medium">Link</th>
                      <th className="pb-3 font-medium">Durum</th>
                      <th className="pb-3 font-medium text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((story, idx) => {
                      const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + idx;
                      return (
                        <motion.tr
                          key={story.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.05 }}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="py-3">
                            <div className="flex flex-col items-center gap-0.5">
                              <button
                                onClick={() => onMoveUp(story)}
                                disabled={globalIndex === 0}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
                                aria-label="Yukarı"
                              >
                                <ChevronUp className="h-3 w-3" />
                              </button>
                              <span className="text-sm text-slate-500 font-mono w-6 text-center">
                                {globalIndex + 1}
                              </span>
                              <button
                                onClick={() => onMoveDown(story)}
                                disabled={globalIndex === filtered.length - 1}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
                                aria-label="Aşağı"
                              >
                                <ChevronDown className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="relative h-10 w-10">
                              <img
                                src={story.imageUrl}
                                alt={story.title}
                                className={`h-full w-full object-cover rounded-md border border-slate-200 ${
                                  !story.isActive ? 'opacity-50' : ''
                                }`}
                              />
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="font-medium text-slate-900 line-clamp-1">
                              {story.title}
                            </span>
                            {story.description && (
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {story.description}
                              </p>
                            )}
                          </td>
                          <td className="py-3">
                            <Badge
                              variant="secondary"
                              className={
                                story.storyType === 'featured-calculator'
                                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                                  : 'bg-rose-100 text-rose-700 hover:bg-rose-100'
                              }
                            >
                              {story.storyType === 'featured-calculator'
                                ? '📊 Hesaplama'
                                : '⭐ Özel'}
                            </Badge>
                          </td>
                          <td className="py-3">
                            {story.link ? (
                              <span className="text-xs text-slate-500 font-mono line-clamp-1 max-w-[200px]">
                                {story.link}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3">
                            <button
                              onClick={() => onToggleActive(story.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                story.isActive
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {story.isActive ? (
                                <>
                                  <Eye className="h-3 w-3" />
                                  Aktif
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3 w-3" />
                                  Pasif
                                </>
                              )}
                            </button>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => onEdit(story)}
                                className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                                aria-label="Düzenle"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => onDelete(story.id)}
                                className="h-8 w-8 text-slate-600 hover:text-red-600 hover:bg-red-50"
                                aria-label="Sil"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          ) : (
            <div className="text-center py-12">
              {searchTerm ? (
                <SearchX className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              ) : (
                <ImageIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              )}
              <p className="text-slate-500 font-medium">
                {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz hikaye yok'}
              </p>
              <p className="text-slate-400 text-sm mt-1">
                {searchTerm
                  ? 'Filtreleri değiştirmeyi deneyin'
                  : 'İlk hikayenizi oluşturmak için "Yeni Hikaye" butonunu kullanın'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
