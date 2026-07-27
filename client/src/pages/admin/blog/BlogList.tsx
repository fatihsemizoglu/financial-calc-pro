import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  Check,
  X,
  Trash2,
  Eye,
  Pencil,
  FileText,
  Users,
  Clock,
  Search,
  ChevronDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { BlogPost } from '@shared/schema';
import type { BlogSortOption } from '../BlogManagement';

const SORT_LABELS: Record<BlogSortOption, string> = {
  'title-asc': 'A’dan Z’ye',
  'title-desc': 'Z’den A’ya',
  'created-desc': 'Yayınlanma Tarihi',
  'updated-desc': 'Güncellenme Tarihi',
  'views-desc': 'En Çok Görüntülenen',
};

const getDateTime = (value: Date | string | null | undefined) => {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

interface BlogListProps {
  blogs: BlogPost[] | undefined;
  isLoading: boolean;
  searchTerm: string;
  statusFilter: 'all' | 'published' | 'draft';
  sortOption: BlogSortOption;
  selectedIds: string[];
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: 'all' | 'published' | 'draft') => void;
  onSortOptionChange: (value: BlogSortOption) => void;
  onResetFilters: () => void;
  onSelectAll: () => void;
  onSelect: (id: string) => void;
  onEdit: (blog: BlogPost) => void;
  onDelete: (id: string) => void;
  onBulkPublish: () => void;
  onBulkDraft: () => void;
  onBulkDelete: () => void;
  onClearSelection: () => void;
}

export function BlogList({
  blogs,
  isLoading,
  searchTerm,
  statusFilter,
  sortOption,
  selectedIds,
  onSearchChange,
  onStatusFilterChange,
  onSortOptionChange,
  onResetFilters,
  onSelectAll,
  onSelect,
  onEdit,
  onDelete,
  onBulkPublish,
  onBulkDraft,
  onBulkDelete,
  onClearSelection,
}: BlogListProps) {
  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // Filter and paginate blogs
  const filteredBlogs =
    blogs
      ?.filter((blog) => {
        const matchesSearch =
          blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (blog.excerpt?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'published' && blog.published) ||
          (statusFilter === 'draft' && !blog.published);
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case 'title-asc':
            return a.title.localeCompare(b.title, 'tr', { sensitivity: 'base' });
          case 'title-desc':
            return b.title.localeCompare(a.title, 'tr', { sensitivity: 'base' });
          case 'created-desc':
            return getDateTime(b.createdAt) - getDateTime(a.createdAt);
          case 'updated-desc':
            return getDateTime(b.updatedAt) - getDateTime(a.updatedAt);
          case 'views-desc':
            return (b.viewCount || 0) - (a.viewCount || 0);
          default:
            return 0;
        }
      }) || [];

  const displayBlogs = filteredBlogs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const totalPages = Math.ceil(filteredBlogs.length / ITEMS_PER_PAGE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-blue-500/5 overflow-hidden">
        <CardHeader className="pb-6 border-b border-slate-100">
          <div className="flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Blog Yazıları</CardTitle>
                  <CardDescription>
                    {filteredBlogs.length} yazı ({(currentPage - 1) * ITEMS_PER_PAGE + 1}-
                    {Math.min(currentPage * ITEMS_PER_PAGE, filteredBlogs.length)} gösteriliyor)
                  </CardDescription>
                </div>
              </div>

              {selectedIds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  className="flex items-center gap-2 bg-blue-50 p-2 rounded-xl border border-blue-100"
                >
                  <span className="text-sm font-medium text-blue-700 px-2">
                    {selectedIds.length} Seçili
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="outline" className="h-9 gap-2">
                        Toplu İşlemler <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={onBulkPublish}>
                        <Check className="mr-2 h-4 w-4 text-green-500" /> Yayınla
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={onBulkDraft}>
                        <X className="mr-2 h-4 w-4 text-amber-500" /> Taslağa Al
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={onBulkDelete}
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
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Başlık veya özet ile ara..."
                  className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-all"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-11 gap-2 border-slate-200">
                      <FileText className="h-4 w-4" />
                      {statusFilter === 'all'
                        ? 'Tüm Durumlar'
                        : statusFilter === 'published'
                          ? 'Yayında'
                          : 'Taslaklar'}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onStatusFilterChange('all')}>
                      Tüm Durumlar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusFilterChange('published')}>
                      Sadece Yayındakiler
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusFilterChange('draft')}>
                      Sadece Taslaklar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-11 gap-2 border-slate-200">
                      <ArrowUpDown className="h-4 w-4" />
                      {SORT_LABELS[sortOption]}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(Object.keys(SORT_LABELS) as BlogSortOption[]).map((option) => (
                      <DropdownMenuItem key={option} onClick={() => onSortOptionChange(option)}>
                        {SORT_LABELS[option]}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {searchTerm || statusFilter !== 'all' || sortOption !== 'updated-desc' ? (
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
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-48"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredBlogs.length > 0 ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-4 px-4 py-2 bg-slate-100 rounded-lg mb-2 border border-slate-200">
                  <Checkbox
                    checked={
                      selectedIds.length === filteredBlogs.length && filteredBlogs.length > 0
                    }
                    onCheckedChange={onSelectAll}
                  />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Tümünü Seç ({filteredBlogs.length} öğe)
                  </span>
                </div>
                {displayBlogs.map((blog, index) => (
                  <motion.div
                    key={blog.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer group ${
                      selectedIds.includes(blog.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-300 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/10 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedIds.includes(blog.id)}
                          onCheckedChange={() => onSelect(blog.id)}
                        />
                      </div>
                      <div
                        className={`p-3 rounded-xl ${
                          blog.published
                            ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                            : 'bg-gradient-to-br from-amber-400 to-orange-500'
                        } text-white shadow-lg shadow-current/20 hidden sm:block`}
                      >
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0" onClick={() => onEdit(blog)}>
                        <div className="flex items-center gap-2 mb-1 overflow-hidden">
                          <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                            {blog.title}
                          </h3>
                          <Badge
                            variant={blog.published ? 'default' : 'secondary'}
                            className={`text-[10px] h-5 px-1.5 ${
                              blog.published
                                ? 'bg-green-100 text-green-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {blog.published ? 'Yayında' : 'Taslak'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {blog.author}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {blog.createdAt
                              ? new Date(blog.createdAt).toLocaleDateString('tr-TR')
                              : '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Link href={`/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer">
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
                          onEdit(blog);
                        }}
                      >
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className="text-sm text-slate-600 hover:text-blue-600 font-medium flex items-center gap-1"
                        >
                          <Pencil className="h-4 w-4" />
                          Düzenle
                        </motion.span>
                      </Link>
                      <Link
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          onDelete(blog.id);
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
                    Sayfa {currentPage} / {totalPages} ({filteredBlogs.length} öğe)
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
                {searchTerm || statusFilter !== 'all' ? (
                  <Search className="h-10 w-10 text-slate-400" />
                ) : (
                  <FileText className="h-10 w-10 text-slate-400" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {searchTerm || statusFilter !== 'all'
                  ? 'Arama Sonucu Bulunamadı'
                  : 'Henüz Blog Yazısı Yok'}
              </h3>
              <p className="text-slate-500 max-w-sm mx-auto mb-4">
                {searchTerm || statusFilter !== 'all'
                  ? 'Filtreleri değiştirmeyi veya arama terimini temizlemeyi deneyin.'
                  : 'İlk blog yazınızı oluşturmak için aşağıdaki butonu kullanın.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
