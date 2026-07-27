import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'wouter';
import {
  Calculator,
  Search,
  Trash2,
  Eye,
  Pencil,
  List,
  Clock,
  ChevronDown,
  X,
  Star,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Calculation, Category } from '@shared/schema';
import type { AdminSortOption } from '../Calculations';

const SORT_LABELS: Record<AdminSortOption, string> = {
  'title-asc': 'A’dan Z’ye',
  'title-desc': 'Z’den A’ya',
  'created-desc': 'Yayınlanma Tarihi',
  'updated-desc': 'Güncellenme Tarihi',
  'views-desc': 'En Çok Görüntülenen',
};

interface CalcListProps {
  calculations: Calculation[] | undefined;
  categories: Category[] | undefined;
  isLoading: boolean;
  filteredCalculations: Calculation[];
  searchTerm: string;
  categoryFilter: string;
  featuredFilter: 'all' | 'featured' | 'standard';
  sortOption: AdminSortOption;
  selectedIds: string[];
  onSearchChange: (value: string) => void;
  onCategoryFilterChange: (value: string) => void;
  onFeaturedFilterChange: (value: 'all' | 'featured' | 'standard') => void;
  onSortOptionChange: (value: AdminSortOption) => void;
  onResetFilters: () => void;
  onToggleSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onEdit: (calc: Calculation) => void;
  onDelete: (id: string) => void;
  onBulkFeatured: (ids: string[], featured: boolean) => void;
  onBulkDelete: (ids: string[]) => void;
  onClearSelection: () => void;
}

export function CalcList({
  calculations: _calculations,
  categories,
  isLoading,
  filteredCalculations,
  searchTerm,
  categoryFilter,
  featuredFilter,
  sortOption,
  selectedIds,
  onSearchChange,
  onCategoryFilterChange,
  onFeaturedFilterChange,
  onSortOptionChange,
  onResetFilters,
  onToggleSelectAll,
  onToggleSelect,
  onEdit,
  onDelete,
  onBulkFeatured,
  onBulkDelete,
  onClearSelection,
}: CalcListProps) {
  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // Filter calculations for display
  const displayCalculations = filteredCalculations.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const totalPages = Math.ceil(filteredCalculations.length / ITEMS_PER_PAGE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-purple-500/5 overflow-hidden">
        <CardHeader className="pb-6 border-b border-slate-100">
          <div className="flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/20">
                  <Calculator className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Hesaplama Araçları</CardTitle>
                  <CardDescription>
                    {filteredCalculations.length} araç ({(currentPage - 1) * ITEMS_PER_PAGE + 1}-
                    {Math.min(currentPage * ITEMS_PER_PAGE, filteredCalculations.length)}{' '}
                    gösteriliyor)
                  </CardDescription>
                </div>
              </div>

              <AnimatePresence>
                {selectedIds.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: 20 }}
                    className="flex items-center gap-2 bg-purple-50 p-2 rounded-xl border border-purple-100"
                  >
                    <span className="text-sm font-medium text-purple-700 px-2">
                      {selectedIds.length} Seçili
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline" className="h-9 gap-2 border-purple-200">
                          Toplu İşlemler <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => onBulkFeatured(selectedIds, true)}>
                          <Star className="mr-2 h-4 w-4 text-amber-500" /> Öne Çıkar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onBulkFeatured(selectedIds, false)}>
                          <Star className="mr-2 h-4 w-4 text-slate-400" /> Öne Çıkarmayı Kaldır
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => {
                            if (
                              confirm(
                                `${selectedIds.length} öğeyi silmek istediğinize emin misiniz?`,
                              )
                            ) {
                              onBulkDelete(selectedIds);
                            }
                          }}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Seçilenleri Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 rounded-full"
                      onClick={onClearSelection}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Başlık veya açıklama ile ara..."
                  className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-all"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
                  <SelectTrigger className="w-[180px] h-11 border-slate-200">
                    <SelectValue placeholder="Tüm Kategoriler" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Kategoriler</SelectItem>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={featuredFilter}
                  onValueChange={(v: 'all' | 'featured' | 'standard') => onFeaturedFilterChange(v)}
                >
                  <SelectTrigger className="w-[160px] h-11 border-slate-200">
                    <SelectValue placeholder="Tüm Durumlar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Durumlar</SelectItem>
                    <SelectItem value="featured">Öne Çıkarılanlar</SelectItem>
                    <SelectItem value="standard">Normal Araçlar</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={sortOption}
                  onValueChange={(v: AdminSortOption) => onSortOptionChange(v)}
                >
                  <SelectTrigger className="w-[190px] h-11 border-slate-200">
                    <ArrowUpDown className="mr-2 h-4 w-4 text-slate-500" />
                    <SelectValue placeholder="Sırala" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(SORT_LABELS) as AdminSortOption[]).map((option) => (
                      <SelectItem key={option} value={option}>
                        {SORT_LABELS[option]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {searchTerm ||
                categoryFilter !== 'all' ||
                featuredFilter !== 'all' ||
                sortOption !== 'updated-desc' ? (
                  <Button
                    variant="ghost"
                    onClick={onResetFilters}
                    className="h-11 px-3 text-slate-500 hover:text-red-500"
                  >
                    Sıfırla
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 border-2 border-slate-200 rounded-xl bg-white"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-md">
                      <Calculator className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-48"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCalculations && filteredCalculations.length > 0 ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-4 px-4 py-2 bg-slate-100 rounded-lg mb-2 border border-slate-200">
                  <Checkbox
                    checked={
                      selectedIds.length === filteredCalculations.length &&
                      filteredCalculations.length > 0
                    }
                    onCheckedChange={onToggleSelectAll}
                  />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Tümünü Seç ({filteredCalculations.length} öğe)
                  </span>
                </div>
                {displayCalculations.map((calc, index) => (
                  <motion.div
                    key={calc.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer group ${
                      selectedIds.includes(calc.id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-300 hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/10 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedIds.includes(calc.id)}
                          onCheckedChange={() => onToggleSelect(calc.id)}
                        />
                      </div>
                      <div
                        className={`p-3 rounded-xl ${
                          calc.featured
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                            : 'bg-gradient-to-br from-violet-400 to-indigo-500'
                        } text-white shadow-lg shadow-current/20 hidden sm:block`}
                      >
                        <Calculator className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0" onClick={() => onEdit(calc)}>
                        <div className="flex items-center gap-2 mb-1 overflow-hidden">
                          <h3 className="font-semibold text-slate-900 group-hover:text-purple-600 transition-colors truncate">
                            {calc.title}
                          </h3>
                          {calc.featured && (
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[10px] h-5 px-1.5 whitespace-nowrap">
                              Öne Çıkan
                            </Badge>
                          )}
                          <Badge
                            variant="secondary"
                            className="text-[10px] h-5 px-1.5 whitespace-nowrap bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100"
                          >
                            {categories?.find((c) => c.id === calc.categoryId)?.name ||
                              'Kategorisiz'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <List className="h-3 w-3" />
                            Sıra: {calc.order}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {calc.createdAt
                              ? new Date(calc.createdAt).toLocaleDateString('tr-TR')
                              : '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/hesaplama/${calc.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                        >
                          <Eye className="h-4 w-4" />
                          Görüntüle
                        </motion.span>
                      </Link>
                      <Link
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          onEdit(calc);
                        }}
                      >
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className="text-sm text-slate-600 hover:text-purple-600 font-medium flex items-center gap-1"
                        >
                          <Pencil className="h-4 w-4" />
                          Düzenle
                        </motion.span>
                      </Link>
                      <Link
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          onDelete(calc.id);
                        }}
                      >
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className="text-sm text-slate-600 hover:text-red-600 font-medium flex items-center gap-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          Sil
                        </motion.span>
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-slate-200">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="border-slate-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Önceki
                  </Button>
                  <span className="text-sm text-slate-600 px-2">
                    Sayfa {currentPage} / {totalPages} ({filteredCalculations.length} öğe)
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="border-slate-300"
                  >
                    Sonraki
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4">
                {searchTerm || categoryFilter !== 'all' || featuredFilter !== 'all' ? (
                  <Search className="h-10 w-10 text-slate-400" />
                ) : (
                  <Calculator className="h-10 w-10 text-slate-400" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {searchTerm || categoryFilter !== 'all' || featuredFilter !== 'all'
                  ? 'Arama Sonucu Bulunamadı'
                  : 'Henüz Hesaplama Yok'}
              </h3>
              <p className="text-slate-500 max-w-sm mx-auto mb-4">
                {searchTerm || categoryFilter !== 'all' || featuredFilter !== 'all'
                  ? 'Filtreleri değiştirmeyi veya arama terimini temizlemeyi deneyin.'
                  : 'İlk finansal hesaplama aracınızı eklemek için aşağıdaki butonu kullanın.'}
              </p>
              {searchTerm || categoryFilter !== 'all' || featuredFilter !== 'all' ? (
                <Button variant="outline" onClick={onResetFilters}>
                  Filtreleri Temizle
                </Button>
              ) : (
                <Button className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700">
                  <Calculator className="mr-2 h-4 w-4" />
                  İlk Hesaplamayı Oluştur
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
