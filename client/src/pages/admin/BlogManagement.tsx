import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { BlogPost, InsertBlogPost, Category } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { BlogHeader, BlogStats, BlogList, BlogForm } from './blog';

export type BlogSortOption =
  | 'title-asc'
  | 'title-desc'
  | 'created-desc'
  | 'updated-desc'
  | 'views-desc';

export default function BlogManagement() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [sortOption, setSortOption] = useState<BlogSortOption>('updated-desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [formData, setFormData] = useState<Partial<InsertBlogPost>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    author: 'Admin',
    tags: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    published: true,
    badge: null,
    featured: false,
  });

  const { data: blogs, isLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 5 * 60 * 1000, // 5 dakika boyunca fresh tut
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertBlogPost) => {
      console.log('[Blog Create] Sending data:', JSON.stringify(data, null, 2));
      return apiRequest('POST', '/api/blog', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      queryClient.refetchQueries({ queryKey: ['/api/blog'] });
      toast({ title: 'Blog yazısı oluşturuldu' });
      resetForm();
    },
    onError: (error: Error) => {
      const msg = error.message || '';
      console.error('[Blog Create] Error:', error);
      console.error('[Blog Create] Error message:', msg);
      console.error('[Blog Create] Error stack:', error.stack);
      if (msg.includes('401')) {
        toast({
          title: 'Oturum Hatası',
          description: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
        return;
      }
      let description = 'Blog yazısı oluşturulamadı';
      try {
        // Try to parse error message from apiRequest
        const parsed = JSON.parse(msg.replace(/^\d+:\s*/, ''));
        if (parsed.details) {
          description = Array.isArray(parsed.details)
            ? parsed.details.map((e: any) => e.message || e).join(', ')
            : String(parsed.details);
        } else if (parsed.error) {
          description = parsed.error;
        } else if (parsed.message) {
          description = parsed.message;
        }
        console.error('[Blog Create] Parsed error:', parsed);
      } catch {
        if (msg) description = msg;
      }
      console.error('[Blog Create] Final description:', description);
      toast({ title: 'Hata', description, variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertBlogPost> }) => {
      return apiRequest('PATCH', `/api/blog/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      toast({ title: 'Blog yazısı güncellendi' });
      resetForm();
    },
    onError: (error: Error) => {
      const msg = error.message || '';
      if (msg.includes('401')) {
        toast({
          title: 'Oturum Hatası',
          description: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
        return;
      }
      let description = 'Blog yazısı güncellenemedi';
      try {
        const parsed = JSON.parse(msg.replace(/^\d+:\s*/, ''));
        if (parsed.details) {
          description = Array.isArray(parsed.details)
            ? parsed.details.map((e: any) => e.message || e).join(', ')
            : String(parsed.details);
        } else if (parsed.error) {
          description = parsed.error;
        }
      } catch {
        if (msg) description = msg;
      }
      toast({ title: 'Hata', description, variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/blog/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      toast({ title: 'Blog yazısı silindi' });
    },
    onError: (error: Error) => {
      const msg = error.message || '';
      if (msg.includes('401')) {
        toast({
          title: 'Oturum Hatası',
          description: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
        return;
      }
      let description = 'Blog yazısı silinemedi';
      try {
        const parsed = JSON.parse(msg.replace(/^\d+:\s*/, ''));
        description = parsed.error || parsed.message || description;
      } catch {
        if (msg) description = msg;
      }
      toast({ title: 'Hata', description, variant: 'destructive' });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return Promise.all(ids.map((id) => apiRequest('DELETE', `/api/blog/${id}`, {})));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      setSelectedIds([]);
      toast({ title: `${selectedIds.length} blog yazısı silindi` });
    },
    onError: (error: Error) => {
      const msg = error.message || '';
      if (msg.includes('401')) {
        toast({
          title: 'Oturum Hatası',
          description: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
        return;
      }
      toast({ title: 'Hata', description: 'Blog yazıları silinemedi', variant: 'destructive' });
    },
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, published }: { ids: string[]; published: boolean }) => {
      return Promise.all(ids.map((id) => apiRequest('PATCH', `/api/blog/${id}`, { published })));
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      setSelectedIds([]);
      toast({
        title: `${variables.ids.length} blog yazısı ${variables.published ? 'yayınlandı' : 'taslağa çekildi'}`,
      });
    },
    onError: (error: Error) => {
      const msg = error.message || '';
      if (msg.includes('401')) {
        toast({
          title: 'Oturum Hatası',
          description: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
        return;
      }
      toast({ title: 'Hata', description: 'İşlem başarısız', variant: 'destructive' });
    },
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === blogs?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(blogs?.map((b) => b.id) || []);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featuredImage: '',
      author: 'Admin',
      category: '',
      categorySlug: '',
      categoryId: null,
      tags: '',
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      published: true,
      badge: null,
      featured: false,
    });
    setEditingBlog(null);
    setDialogOpen(false);
  };

  const handleSubmit = async (data: Partial<InsertBlogPost>) => {
    // Client-side validation
    const title = data.title?.trim() || '';
    const slug = data.slug?.trim() || '';
    const content = data.content?.trim() || '';

    // Strip HTML tags from content for validation
    const plainContent = content.replace(/<[^>]*>/g, '').trim();

    if (!title) {
      toast({ title: 'Hata', description: 'Başlık zorunludur', variant: 'destructive' });
      return;
    }
    if (!slug) {
      toast({ title: 'Hata', description: 'Slug zorunludur', variant: 'destructive' });
      return;
    }
    if (!plainContent) {
      toast({ title: 'Hata', description: 'İçerik zorunludur', variant: 'destructive' });
      return;
    }

    if (editingBlog) {
      updateMutation.mutate({ id: editingBlog.id, data: data as InsertBlogPost });
    } else {
      createMutation.mutate(data as InsertBlogPost);
    }
  };

  const handleEdit = (blog: BlogPost) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      slug: blog.slug,
      excerpt: blog.excerpt || '',
      content: blog.content,
      featuredImage: blog.featuredImage || '',
      author: blog.author || 'Admin',
      category: blog.category || '',
      categorySlug: blog.categorySlug || '',
      categoryId: blog.categoryId || null,
      tags: blog.tags || '',
      seoTitle: blog.seoTitle || '',
      seoDescription: blog.seoDescription || '',
      seoKeywords: blog.seoKeywords || '',
      published: blog.published ?? true,
      badge: (blog.badge as 'new' | 'popular' | 'editor_pick' | null) || null,
      featured: blog.featured ?? false,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu blog yazısını silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleBulkPublish = () => {
    bulkStatusMutation.mutate({ ids: selectedIds, published: true });
  };

  const handleBulkDraft = () => {
    bulkStatusMutation.mutate({ ids: selectedIds, published: false });
  };

  const handleBulkDelete = () => {
    if (confirm(`${selectedIds.length} öğeyi silmek istediğinize emin misiniz?`)) {
      bulkDeleteMutation.mutate(selectedIds);
    }
  };

  const publishedCount = blogs?.filter((b) => b.published)?.length || 0;
  const draftCount = blogs?.filter((b) => !b.published)?.length || 0;

  return (
    <div className="space-y-8">
      <BlogHeader publishedCount={publishedCount} onAddClick={() => setDialogOpen(true)} />

      <BlogStats
        totalCount={blogs?.length || 0}
        publishedCount={publishedCount}
        draftCount={draftCount}
      />

      <BlogList
        blogs={blogs}
        isLoading={isLoading}
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        sortOption={sortOption}
        selectedIds={selectedIds}
        onSearchChange={setSearchTerm}
        onStatusFilterChange={setStatusFilter}
        onSortOptionChange={setSortOption}
        onResetFilters={() => {
          setSearchTerm('');
          setStatusFilter('all');
          setSortOption('updated-desc');
        }}
        onSelectAll={toggleSelectAll}
        onSelect={toggleSelect}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onBulkPublish={handleBulkPublish}
        onBulkDraft={handleBulkDraft}
        onBulkDelete={handleBulkDelete}
        onClearSelection={() => setSelectedIds([])}
      />

      <BlogForm
        open={dialogOpen}
        editingBlog={editingBlog}
        categories={categories}
        formData={formData}
        isPending={createMutation.isPending || updateMutation.isPending}
        onOpenChange={setDialogOpen}
        onFormDataChange={setFormData}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />
    </div>
  );
}
