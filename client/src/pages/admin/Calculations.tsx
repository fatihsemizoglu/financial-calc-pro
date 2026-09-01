import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { Calculation, InsertCalculation, Category } from '@shared/schema';
import { CalcHeader } from './calculation-components/CalcHeader';
import { CalcStats } from './calculation-components/CalcStats';
import { CalcList } from './calculation-components/CalcList';
import { CalcForm } from './calculation-components/CalcForm';

export type AdminSortOption =
  | 'title-asc'
  | 'title-desc'
  | 'created-desc'
  | 'updated-desc'
  | 'views-desc';

const getDateTime = (value: Date | string | null | undefined) => {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

export default function AdminCalculations() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCalculation, setEditingCalculation] = useState<Calculation | null>(null);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'featured' | 'standard'>('all');
  const [sortOption, setSortOption] = useState<AdminSortOption>('updated-desc');

  // Selection States
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [useGutenberg, setUseGutenberg] = useState(false);
  const [blocks, setBlocks] = useState([{ id: '1', type: 'paragraph', content: '', order: 0 }]);

  // Related articles state
  const [relatedArticles, setRelatedArticles] = useState<
    Array<{
      id: string;
      blogPostId: string;
      title: string;
      slug: string;
    }>
  >([]);

  const [formData, setFormData] = useState<InsertCalculation>({
    categoryId: '',
    title: '',
    slug: '',
    description: '',
    calculationType: 'custom_html',
    formula: '{}',
    fields: '[]',
    explanation: '',
    exampleData: '',
    showJournalEntry: false,
    journalTemplate: '',
    featured: false,
    order: 0,
    metaTitle: '',
    metaDescription: '',
    keywords: '',
    customHtml: '',
    badge: null,
  });

  const [availableBlogPosts, setAvailableBlogPosts] = useState<
    Array<{
      id: string;
      blogPostId?: string;
      title: string;
      slug: string;
    }>
  >([]);

  const { data: calculations, isLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCalculation) => {
      return apiRequest('POST', '/api/calculations', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({
        title: '✅ Hesaplama Oluşturuldu',
        description: 'Yeni hesaplama başarıyla oluşturuldu',
        variant: 'success',
      });
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: 'Hata',
        description: error.message || 'Hesaplama oluşturulamadı',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCalculation> }) => {
      return apiRequest('PATCH', `/api/calculations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({
        title: '✏️ Hesaplama Güncellendi',
        description: 'Değişiklikler başarıyla kaydedildi',
        variant: 'success',
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/calculations/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({
        title: '🗑️ Hesaplama Silindi',
        description: 'Hesaplama kalıcı olarak silindi',
        variant: 'destructive',
      });
    },
  });

  // Bulk Mutations
  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return Promise.all(ids.map((id) => apiRequest('DELETE', `/api/calculations/${id}`, {})));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      setSelectedIds([]);
      toast({
        title: '🗑️ Toplu Silme Tamamlandı',
        description: `${selectedIds.length} hesaplama silindi`,
        variant: 'destructive',
      });
    },
  });

  const bulkFeaturedMutation = useMutation({
    mutationFn: async ({ ids, featured }: { ids: string[]; featured: boolean }) => {
      return Promise.all(
        ids.map((id) => apiRequest('PATCH', `/api/calculations/${id}`, { featured })),
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      setSelectedIds([]);
      toast({
        title: variables.featured ? '⭐ Öne Çıkarıldı' : '➡️ Normal Duruma Getirildi',
        description: `${variables.ids.length} hesaplama güncellendi`,
        variant: 'success',
      });
    },
  });

  // Filtered Calculations
  const filteredCalculations = useMemo(() => {
    if (!calculations) return [];

    const filtered = calculations.filter((calc) => {
      const matchesSearch =
        calc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (calc.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || calc.categoryId === categoryFilter;
      const matchesFeatured =
        featuredFilter === 'all' ||
        (featuredFilter === 'featured' && calc.featured) ||
        (featuredFilter === 'standard' && !calc.featured);

      return matchesSearch && matchesCategory && matchesFeatured;
    });

    return [...filtered].sort((a, b) => {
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
    });
  }, [calculations, searchTerm, categoryFilter, featuredFilter, sortOption]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredCalculations.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCalculations.map((c) => c.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const resetForm = () => {
    setFormData({
      categoryId: '',
      title: '',
      slug: '',
      description: '',
      calculationType: 'custom_html',
      formula: '{}',
      fields: '[]',
      explanation: '',
      exampleData: '',
      showJournalEntry: false,
      journalTemplate: '',
      featured: false,
      order: 0,
      metaTitle: '',
      metaDescription: '',
      keywords: '',
      customHtml: '',
      badge: null,
    });
    setEditingCalculation(null);
    setDialogOpen(false);
    setUseGutenberg(false);
    setBlocks([{ id: '1', type: 'paragraph', content: '', order: 0 }]);
    setRelatedArticles([]);
    setAvailableBlogPosts([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.categoryId.trim()) {
      toast({ title: 'Hata', description: 'Kategori seçimi zorunludur', variant: 'destructive' });
      return;
    }

    if (!formData.title.trim()) {
      toast({ title: 'Hata', description: 'Başlık zorunludur', variant: 'destructive' });
      return;
    }

    if (!formData.slug.trim()) {
      toast({ title: 'Hata', description: 'Slug zorunludur', variant: 'destructive' });
      return;
    }

    if (formData.calculationType === 'standard') {
      if (!formData.fields || formData.fields.trim() === '' || formData.fields.trim() === '[]') {
        toast({
          title: 'Hata',
          description: 'Standart hesaplama için alanlar zorunludur',
          variant: 'destructive',
        });
        return;
      }
      if (!formData.formula || formData.formula.trim() === '' || formData.formula.trim() === '{}') {
        toast({
          title: 'Hata',
          description: 'Standart hesaplama için formül zorunludur',
          variant: 'destructive',
        });
        return;
      }
    } else if (formData.calculationType === 'custom_html') {
      if (!formData.customHtml || formData.customHtml.trim() === '') {
        toast({
          title: 'Hata',
          description: 'Özel HTML hesaplama için HTML kodu zorunludur',
          variant: 'destructive',
        });
        return;
      }
    }

    const finalData = { ...formData } as InsertCalculation;

    // If using Gutenberg editor, convert blocks to JSON for explanation
    if (useGutenberg) {
      finalData.explanation = JSON.stringify(blocks);
    }

    if (editingCalculation) {
      updateMutation.mutate(
        { id: editingCalculation.id, data: finalData },
        {
          onSuccess: () => {
            saveRelatedArticles(editingCalculation.id);
          },
        },
      );
    } else {
      createMutation.mutate(finalData, {
        onSuccess: async (response) => {
          const data = await response.json();
          if (data?.id) {
            saveRelatedArticles(data.id);
          }
        },
      });
    }
  };

  // Save related articles to the API
  const saveRelatedArticles = async (calcId: string) => {
    try {
      const blogPostIds = relatedArticles.map((a) => a.blogPostId);
      const apiUrl = `/api/calculations/${calcId}/related-articles`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ blogPostIds }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[saveRelatedArticles] Failed:', response.status, errorText);
      }
    } catch (error) {
      console.error('[saveRelatedArticles] Exception:', error);
    }
  };

  const handleEdit = async (calculation: Calculation) => {
    // List endpoints intentionally omit large text columns (custom_html,
    // explanation) for performance. Fetch the full row so the edit form
    // shows the existing custom HTML code.
    let full: Calculation = calculation;
    try {
      const response = await fetch(`/api/calculations/${calculation.id}`);
      if (response.ok) {
        const data = (await response.json()) as Calculation;
        if (data && data.id) full = data;
      }
    } catch (error) {
      console.error('[handleEdit] Failed to load full calculation, using list row:', error);
    }

    setEditingCalculation(full);
    setFormData({
      categoryId: full.categoryId,
      title: full.title,
      slug: full.slug,
      description: full.description || '',
      calculationType: full.calculationType || 'custom_html',
      formula: full.formula || '{}',
      fields: full.fields || '[]',
      explanation: full.explanation || '',
      exampleData: full.exampleData || '',
      showJournalEntry: full.showJournalEntry || false,
      journalTemplate: full.journalTemplate || '',
      featured: full.featured || false,
      order: full.order || 0,
      metaTitle: full.metaTitle || '',
      metaDescription: full.metaDescription || '',
      keywords: full.keywords || '',
      customHtml: full.customHtml || '',
      badge: (full.badge as 'new' | 'popular' | 'editor_pick' | null) || null,
      mainImage: full.mainImage || null,
    });

    // Parse blocks from explanation if exists
    try {
      if (full.explanation && full.explanation.startsWith('[')) {
        const parsedBlocks = JSON.parse(full.explanation);
        setBlocks(parsedBlocks);
        setUseGutenberg(true);
      } else {
        setUseGutenberg(false);
      }
    } catch {
      setUseGutenberg(false);
    }

    // Load related articles for this calculation
    loadRelatedArticles(calculation.id);

    // Load available blog posts for this category
    if (calculation.categoryId) {
      loadAvailableBlogPosts(calculation.categoryId);
    }

    setDialogOpen(true);
  };

  const loadRelatedArticles = async (calcId: string) => {
    try {
      const response = await fetch(`/api/calculations/${calcId}/related-articles`);
      if (response.ok) {
        const data = await response.json();
        setRelatedArticles(data || []);
      } else {
        console.error('[loadRelatedArticles] Failed to load. Status:', response.status);
        setRelatedArticles([]);
      }
    } catch (error) {
      console.error('[loadRelatedArticles] Failed to load related articles:', error);
      setRelatedArticles([]);
    }
  };

  const loadAvailableBlogPosts = async (categoryId: string) => {
    try {
      if (!categoryId) {
        setAvailableBlogPosts([]);
        return;
      }

      // Find the category info
      const category = categories?.find((c) => c.id === categoryId);
      if (!category) {
        setAvailableBlogPosts([]);
        return;
      }

      // Fetch all published blog posts and filter client-side
      const response = await fetch('/api/blog-posts/all');
      if (response.ok) {
        const allPosts = await response.json();
        // Filter by category name, slug, or ID
        const filtered = (allPosts || []).filter((post: any) => {
          // Supabase returns snake_case, so check both formats
          return (
            post.category === category.name ||
            post.category_slug === category.slug ||
            post.category_id === category.id ||
            post.categorySlug === category.slug ||
            post.categoryId === category.id
          );
        });
        setAvailableBlogPosts(filtered);
      } else {
        console.error(`[Blog Posts] Failed to load: ${response.status}`);
        setAvailableBlogPosts([]);
      }
    } catch (error) {
      console.error('[Blog Posts] Failed to load blog posts:', error);
      setAvailableBlogPosts([]);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu hesaplamayı silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-8">
      <CalcHeader
        calculationsCount={calculations?.length || 0}
        onAddClick={() => setDialogOpen(true)}
      />

      <CalcStats calculations={calculations} categories={categories} />

      <CalcList
        calculations={calculations}
        categories={categories}
        isLoading={isLoading}
        filteredCalculations={filteredCalculations}
        searchTerm={searchTerm}
        categoryFilter={categoryFilter}
        featuredFilter={featuredFilter}
        sortOption={sortOption}
        selectedIds={selectedIds}
        onSearchChange={setSearchTerm}
        onCategoryFilterChange={setCategoryFilter}
        onFeaturedFilterChange={setFeaturedFilter}
        onSortOptionChange={setSortOption}
        onResetFilters={() => {
          setSearchTerm('');
          setCategoryFilter('all');
          setFeaturedFilter('all');
          setSortOption('updated-desc');
        }}
        onToggleSelectAll={toggleSelectAll}
        onToggleSelect={toggleSelect}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onBulkFeatured={(ids, featured) => bulkFeaturedMutation.mutate({ ids, featured })}
        onBulkDelete={(ids) => bulkDeleteMutation.mutate(ids)}
        onClearSelection={() => setSelectedIds([])}
      />

      <CalcForm
        dialogOpen={dialogOpen}
        editingCalculation={editingCalculation}
        categories={categories}
        formData={formData}
        useGutenberg={useGutenberg}
        blocks={blocks}
        isPending={createMutation.isPending || updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) resetForm();
          setDialogOpen(open);
        }}
        onFormDataChange={(data) => {
          setFormData(data);
          // Load blog posts when category changes
          if (data.categoryId && data.categoryId !== formData.categoryId) {
            loadAvailableBlogPosts(data.categoryId);
          }
        }}
        onUseGutenbergChange={setUseGutenberg}
        onBlocksChange={setBlocks}
        onResetForm={resetForm}
        onSubmit={handleSubmit}
        relatedArticles={relatedArticles}
        availableBlogPosts={availableBlogPosts}
        onRelatedArticlesChange={(ids) => {
          const selected = ids
            .map((id) => {
              const existing = relatedArticles.find((a) => a.blogPostId === id);
              if (existing) return existing;
              const post = availableBlogPosts.find((p) => p.id === id);
              if (post) {
                return { id: '', blogPostId: post.id, title: post.title, slug: post.slug };
              }
              return null;
            })
            .filter(Boolean) as typeof relatedArticles;

          setRelatedArticles(selected);
        }}
      />
    </div>
  );
}
