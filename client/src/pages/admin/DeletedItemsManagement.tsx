import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Trash2, RotateCcw, FileText, FolderTree, Calculator, SearchX, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DeletedItem {
  id: string;
  title: string;
  slug: string;
  deleted_at: string;
}

interface DeletedItems {
  categories: DeletedItem[];
  calculations: DeletedItem[];
  blogPosts: DeletedItem[];
}

function DeletedTable({
  items,
  type,
  onRestore,
  search,
  onSearchChange,
}: {
  items: DeletedItem[] | undefined;
  type: string;
  onRestore: (id: string) => void;
  search: string;
  onSearchChange: (v: string) => void;
}) {
  const filtered = (items || []).filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.slug.toLowerCase().includes(search.toLowerCase()),
  );

  const typeIcons: Record<string, any> = {
    categories: FolderTree,
    calculations: Calculator,
    blogPosts: FileText,
  };
  const Icon = typeIcons[type] || FileText;

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12">
        <Trash2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">Çöp kutusu boş</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Silinen öğelerde ara..."
          className="pl-9 w-64 rounded-lg"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
              <th className="pb-3 font-medium">Başlık</th>
              <th className="pb-3 font-medium">Slug</th>
              <th className="pb-3 font-medium">Silinme Tarihi</th>
              <th className="pb-3 font-medium text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item, idx) => (
              <motion.tr
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                className="hover:bg-slate-50 transition-colors"
              >
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span className="font-medium text-slate-900">{item.title}</span>
                  </div>
                </td>
                <td className="py-3">
                  <span className="text-sm text-slate-500 font-mono">{item.slug}</span>
                </td>
                <td className="py-3">
                  <span className="text-sm text-slate-500">
                    {new Date(item.deleted_at).toLocaleDateString('tr-TR')}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onRestore(item.id)}
                    className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 gap-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Geri Yükle
                  </Button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DeletedItemsManagement() {
  const { toast } = useToast();
  const [search, setSearch] = useState({ categories: '', calculations: '', blogPosts: '' });

  const { data, isLoading } = useQuery<DeletedItems>({
    queryKey: ['/api/admin/deleted-items'],
  });

  const totalDeleted =
    (data?.categories?.length || 0) +
    (data?.calculations?.length || 0) +
    (data?.blogPosts?.length || 0);

  const restoreMutation = useMutation({
    mutationFn: async ({ id, type }: { id: string; type: string }) => {
      const endpoint =
        type === 'categories'
          ? `/api/categories/${id}/restore`
          : type === 'calculations'
            ? `/api/calculations/${id}/restore`
            : `/api/blog/${id}/restore`;
      return apiRequest('POST', endpoint, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/deleted-items'] });
      toast({ title: 'Öğe geri yüklendi' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Geri yükleme başarısız',
        variant: 'destructive',
      });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl shadow-lg shadow-red-500/20">
          <Trash2 className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Çöp Kutusu</h1>
          <p className="text-sm text-slate-500">
            {totalDeleted > 0 ? `${totalDeleted} silinmiş öğe` : 'Çöp kutusu boş'}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="categories">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="categories" className="gap-2">
              <FolderTree className="h-4 w-4" />
              Kategoriler ({data?.categories?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="calculations" className="gap-2">
              <Calculator className="h-4 w-4" />
              Hesaplamalar ({data?.calculations?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="blogPosts" className="gap-2">
              <FileText className="h-4 w-4" />
              Blog Yazıları ({data?.blogPosts?.length || 0})
            </TabsTrigger>
          </TabsList>
          <div className="mt-6">
            <TabsContent value="categories">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FolderTree className="h-5 w-5 text-emerald-500" />
                    Silinen Kategoriler
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DeletedTable
                    items={data?.categories}
                    type="categories"
                    onRestore={(id) => restoreMutation.mutate({ id, type: 'categories' })}
                    search={search.categories}
                    onSearchChange={(v) => setSearch({ ...search, categories: v })}
                  />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="calculations">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-violet-500" />
                    Silinen Hesaplamalar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DeletedTable
                    items={data?.calculations}
                    type="calculations"
                    onRestore={(id) => restoreMutation.mutate({ id, type: 'calculations' })}
                    search={search.calculations}
                    onSearchChange={(v) => setSearch({ ...search, calculations: v })}
                  />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="blogPosts">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Silinen Blog Yazıları
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DeletedTable
                    items={data?.blogPosts}
                    type="blogPosts"
                    onRestore={(id) => restoreMutation.mutate({ id, type: 'blogPosts' })}
                    search={search.blogPosts}
                    onSearchChange={(v) => setSearch({ ...search, blogPosts: v })}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      )}
    </div>
  );
}
