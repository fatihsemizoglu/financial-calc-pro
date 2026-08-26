import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import {
  FolderTree,
  Pencil,
  Trash2,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { Category } from '@shared/schema';

interface CategoryListProps {
  categories: Category[] | undefined;
  isLoading: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onBulkDelete?: (ids: string[]) => void;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
}

type SortOrder = 'name-asc' | 'name-desc' | 'order-asc' | 'order-desc';

const getColorStyle = (index: number) => {
  const styles = [
    {
      from: 'from-orange-500',
      to: 'to-amber-400',
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-600',
      hover: 'hover:border-orange-400',
    },
    {
      from: 'from-blue-500',
      to: 'to-cyan-400',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-600',
      hover: 'hover:border-blue-400',
    },
    {
      from: 'from-emerald-500',
      to: 'to-teal-400',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-600',
      hover: 'hover:border-emerald-400',
    },
    {
      from: 'from-violet-500',
      to: 'to-purple-400',
      bg: 'bg-violet-50',
      border: 'border-violet-200',
      text: 'text-violet-600',
      hover: 'hover:border-violet-400',
    },
    {
      from: 'from-rose-500',
      to: 'to-pink-400',
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-600',
      hover: 'hover:border-rose-400',
    },
    {
      from: 'from-cyan-500',
      to: 'to-blue-400',
      bg: 'bg-cyan-50',
      border: 'border-cyan-200',
      text: 'text-cyan-600',
      hover: 'hover:border-cyan-400',
    },
    {
      from: 'from-indigo-500',
      to: 'to-blue-400',
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      text: 'text-indigo-600',
      hover: 'hover:border-indigo-400',
    },
    {
      from: 'from-teal-500',
      to: 'to-emerald-400',
      bg: 'bg-teal-50',
      border: 'border-teal-200',
      text: 'text-teal-600',
      hover: 'hover:border-teal-400',
    },
  ];
  return styles[index % 8];
};

export function CategoryList({
  categories,
  isLoading,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onBulkDelete,
  onEdit,
  onDelete,
}: CategoryListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('order-asc');
  const ITEMS_PER_PAGE = 8;
  const [currentPage, setCurrentPage] = useState(1);

  const hasSelectionSupport = Boolean(onToggleSelect && onToggleSelectAll && onBulkDelete);

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    let result = [...categories];
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (cat) =>
          cat.name.toLowerCase().includes(query) ||
          cat.slug.toLowerCase().includes(query) ||
          (cat.description && cat.description.toLowerCase().includes(query)),
      );
    }
    switch (sortOrder) {
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'order-asc':
        result.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        break;
      case 'order-desc':
        result.sort((a, b) => (b.order ?? 0) - (a.order ?? 0));
        break;
    }
    return result;
  }, [categories, searchQuery, sortOrder]);

  const totalPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE);
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const allPageSelected =
    hasSelectionSupport &&
    paginatedCategories.length > 0 &&
    paginatedCategories.every((c) => selectedIds.includes(c.id));
  const someSelected = selectedIds.length > 0;
  const clearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl p-4 text-white shadow-lg shadow-orange-500/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Toplam Kategori</p>
              <p className="text-2xl font-bold mt-1">{categories?.length || 0}</p>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <FolderTree className="h-5 w-5" />
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl p-4 text-white shadow-lg shadow-emerald-500/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Aktif Kategoriler</p>
              <p className="text-2xl font-bold mt-1">{filteredCategories.length}</p>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <Filter className="h-5 w-5" />
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl p-4 text-white shadow-lg shadow-rose-500/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-rose-100 text-sm font-medium">Pasif Kategoriler</p>
              <p className="text-2xl font-bold mt-1">
                {searchQuery && categories ? categories.length - filteredCategories.length : 0}
              </p>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <X className="h-5 w-5" />
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl p-4 text-white shadow-lg shadow-violet-500/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-violet-100 text-sm font-medium">Arama Sonucu</p>
              <p className="text-2xl font-bold mt-1">
                {searchQuery ? filteredCategories.length : '-'}
              </p>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <Search className="h-5 w-5" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 mb-4 p-4 bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="relative flex-1 w-full sm:max-w-sm group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
          <Input
            placeholder="Kategori ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 bg-slate-50 group-focus-within:bg-white group-focus-within:shadow-md transition-all rounded-lg"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 transition-colors bg-slate-100 rounded-full p-1"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="p-2 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg border border-emerald-200">
            <Filter className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="relative">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="h-10 pl-3 pr-10 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:ring-emerald-500 bg-white cursor-pointer hover:border-emerald-300 transition-all font-medium text-slate-700 appearance-none min-w-[160px]"
            >
              <option value="order-asc">Sıra (Artan)</option>
              <option value="order-desc">Sıra (Azalan)</option>
              <option value="name-asc">İsim (A-Z)</option>
              <option value="name-desc">İsim (Z-A)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg text-white text-sm font-medium shadow-sm">
          {currentPage} / {totalPages || 1}
        </div>
      </div>

      {/* Bulk selection bar */}
      {hasSelectionSupport && (
        <div className="flex flex-wrap items-center gap-3 mb-4 p-3 bg-white rounded-xl shadow-sm border border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <Checkbox
              checked={allPageSelected}
              onCheckedChange={() => onToggleSelectAll?.()}
              aria-label="Bu sayfadaki tümünü seç"
            />
            <span className="text-sm font-medium text-slate-600">Tümünü Seç</span>
          </label>
          {someSelected && (
            <>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
                {selectedIds.length} seçili
              </span>
              <Button
                variant="destructive"
                size="sm"
                className="ml-auto"
                onClick={() => {
                  if (
                    confirm(
                      `${selectedIds.length} kategoriyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
                    )
                  ) {
                    onBulkDelete?.(selectedIds);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Seçilenleri Sil
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Bulk delete flow clears the selection on success
                  selectedIds.forEach((id) => onToggleSelect?.(id));
                }}
              >
                Seçimi Temizle
              </Button>
            </>
          )}
        </div>
      )}

      <Card className="border-0 bg-white/90 backdrop-blur-xl shadow-xl shadow-slate-200/50 overflow-hidden">
        <CardContent className="pt-4 bg-slate-50/30">
          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between p-4 rounded-xl border-2 border-slate-100 bg-white animate-pulse"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-xl">
                      <FolderTree className="h-5 w-5 text-slate-300" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-32"></div>
                      <div className="h-3 bg-slate-200 rounded w-48"></div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-8 w-20 bg-slate-200 rounded"></div>
                    <div className="h-8 w-20 bg-slate-200 rounded"></div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : paginatedCategories.length > 0 ? (
            <>
              <div className="grid gap-3">
                {paginatedCategories.map((category, index) => {
                  const style = getColorStyle(index)!;
                  return (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ scale: 1.005, y: -2 }}
                      className={`relative flex items-center justify-between p-4 rounded-xl border-2 ${style.border} ${style.hover} ${style.bg} hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 cursor-pointer group overflow-hidden`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${style.from} ${style.to}`}
                      />
                      <div className="flex items-center gap-4 pl-3">
                        {hasSelectionSupport && (
                          <Checkbox
                            checked={selectedIds.includes(category.id)}
                            onCheckedChange={() => onToggleSelect?.(category.id)}
                            aria-label={`${category.name} seç`}
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        <div
                          className={`p-3 rounded-xl bg-gradient-to-br ${style.from} ${style.to} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                        >
                          <FolderTree className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3
                              className={`font-bold ${style.text} truncate group-hover:text-opacity-80 transition-colors`}
                            >
                              {category.name}
                            </h3>
                            <Badge
                              variant="outline"
                              className={`${style.bg} ${style.text} border-0 text-xs font-semibold px-2 py-0.5`}
                            >
                              #{category.order ?? 0}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <code className="text-xs bg-white/80 px-2 py-0.5 rounded border border-slate-200 text-slate-500 font-mono">
                              /kategori/{category.slug}
                            </code>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-400">
                              Sıra: {category.order ?? 0}
                            </span>
                          </div>
                          {category.description && (
                            <p className="text-sm text-slate-500 mt-1 line-clamp-1 truncate">
                              {category.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pr-2">
                        <Link
                          href={`/kategori/${category.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`${style.text} hover:bg-white/80 transition-colors`}
                          >
                            <ExternalLink className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Görüntüle</span>
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(category)}
                          className="text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          <span className="hidden sm:inline">Düzenle</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(category.id)}
                          className="text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              {totalPages > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-slate-200"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="border-slate-300 hover:bg-slate-50"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Önceki
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className={
                          currentPage === page
                            ? 'bg-emerald-500 hover:bg-emerald-600'
                            : 'hover:bg-slate-100'
                        }
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="border-slate-300 hover:bg-slate-50"
                  >
                    Sonraki
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </motion.div>
              )}
            </>
          ) : searchQuery ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4">
                <Search className="h-10 w-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Sonuç Bulunamadı</h3>
              <p className="text-slate-500 max-w-sm mx-auto">
                "{searchQuery}" için eşleşen kategori bulunamadı.
              </p>
              <Button onClick={clearSearch} className="mt-4 bg-emerald-500 hover:bg-emerald-600">
                Temizle
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 mb-4">
                <FolderTree className="h-10 w-10 text-emerald-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Henüz Kategori Yok</h3>
              <p className="text-slate-500 max-w-sm mx-auto mb-4">
                İlk hesaplama kategorinizi oluşturmak için yeni kategori ekle butonunu kullanın.
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
