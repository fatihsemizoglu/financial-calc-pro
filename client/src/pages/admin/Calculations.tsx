import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { Calculation, InsertCalculation, Category } from '@shared/schema';
import { CalcHeader } from './calculation-components/CalcHeader';
import { CalcStats } from './calculation-components/CalcStats';
import { CalcList } from './calculation-components/CalcList';
import { CalcForm } from './calculation-components/CalcForm';
import { ImageManager } from './calculation-components/ImageManager';

export default function AdminCalculations() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCalculation, setEditingCalculation] = useState<Calculation | null>(null);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'featured' | 'standard'>('all');

  // Selection States
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [useGutenberg, setUseGutenberg] = useState(false);
  const [blocks, setBlocks] = useState([{ id: '1', type: 'paragraph', content: '', order: 0 }]);

  // Image Management State
  const [images, setImages] = useState<
    Array<{
      id: string;
      url: string;
      altText: string | null;
      caption: string | null;
      orderIndex: number;
      isMain: boolean;
    }>
  >([]);
  const [mainImage, setMainImage] = useState<string | null>(null);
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

  // Fetch blog posts based on selected category
  const queryKey = formData.categoryId
    ? [`/api/blog-posts/by-category/${formData.categoryId}`]
    : ['/api/blog-posts/all'];

  const { data: blogPostsData, isLoading: isLoadingBlogPosts } = useQuery({
    queryKey,
    queryFn: async () => {
      const key = queryKey[0] || '/api/blog-posts/all';
      const res = await apiRequest('GET', key);
      const posts: any[] = res;
      return posts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
      }));
    },
    enabled: true,
    staleTime: 0,
  });

  const blogPosts = isLoadingBlogPosts ? [] : ((blogPostsData as any[]) ?? []);

  const { data: calculations, isLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCalculation) => {
      console.log('[Calc Create] Sending data:', JSON.stringify(data));
      return apiRequest('POST', '/api/calculations', data);
    },
    onSuccess: (response) => {
      console.log('[Calc Create] Success:', response);
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({
        title: '✅ Hesaplama Oluşturuldu',
        description: 'Yeni hesaplama başarıyla oluşturuldu',
        variant: 'success',
      });
      resetForm();
    },
    onError: (error: Error) => {
      console.error('[Calc Create] Error:', error);
      console.error('[Calc Create] Error message:', error.message);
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

    return calculations.filter((calc) => {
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
  }, [calculations, searchTerm, categoryFilter, featuredFilter]);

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
    setImages([]);
    setMainImage(null);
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

    const finalData = { ...formData, mainImage } as InsertCalculation;

    // If using Gutenberg editor, convert blocks to JSON for explanation
    if (useGutenberg) {
      finalData.explanation = JSON.stringify(blocks);
    }

    console.log('[handleSubmit] formData.badge:', formData.badge);
    console.log('[handleSubmit] finalData:', JSON.stringify(finalData, null, 2));
    console.log('[handleSubmit] relatedArticles before save:', relatedArticles);

    if (editingCalculation) {
      updateMutation.mutate(
        { id: editingCalculation.id, data: finalData },
        {
          onSuccess: () => {
            console.log('[handleSubmit] Update successful, now saving related articles...');
            // Save related articles after calculation is updated
            saveRelatedArticles(editingCalculation.id);
          },
        },
      );
    } else {
      createMutation.mutate(finalData, {
        onSuccess: async (response) => {
          const data = await response.json();
          console.log('[handleSubmit] Create successful, response:', data);
          if (data?.id) {
            console.log('[handleSubmit] New calculation ID:', data.id);
            saveRelatedArticles(data.id);
          }
        },
      });
    }
  };

  // Save related articles to the API
  const saveRelatedArticles = async (calcId: string) => {
    try {
      console.log('[saveRelatedArticles] ===== STARTING SAVE =====');
      console.log('[saveRelatedArticles] Calculation ID:', calcId);
      console.log(
        '[saveRelatedArticles] Current relatedArticles state:',
        JSON.stringify(relatedArticles, null, 2),
      );

      const blogPostIds = relatedArticles.map((a) => a.blogPostId);
      console.log('[saveRelatedArticles] Extracted blogPostIds:', blogPostIds);
      console.log('[saveRelatedArticles] Number of articles to save:', blogPostIds.length);

      if (blogPostIds.length === 0) {
        console.log('[saveRelatedArticles] No articles to save, clearing existing...');
      }

      const apiUrl = `/api/calculations/${calcId}/related-articles`;
      console.log('[saveRelatedArticles] POST URL:', apiUrl);
      console.log('[saveRelatedArticles] Request body:', JSON.stringify({ blogPostIds }));

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ blogPostIds }),
      });

      console.log('[saveRelatedArticles] Response status:', response.status);
      console.log('[saveRelatedArticles] Response ok:', response.ok);

      if (response.ok) {
        const result = await response.json();
        console.log('[saveRelatedArticles] ✅ SUCCESS! Saved', blogPostIds.length, 'articles');
        console.log('[saveRelatedArticles] Response data:', result);
      } else {
        const errorText = await response.text();
        console.error('[saveRelatedArticles] ❌ FAILED! Status:', response.status);
        console.error('[saveRelatedArticles] Response text:', errorText);
        try {
          const errorData = JSON.parse(errorText);
          console.error('[saveRelatedArticles] Error data:', errorData);
        } catch (e) {
          // Not JSON
        }
      }
    } catch (error) {
      console.error('[saveRelatedArticles] ❌ EXCEPTION:', error);
      console.error(
        '[saveRelatedArticles] Error stack:',
        error instanceof Error ? error.stack : 'N/A',
      );
    }
  };

  const handleEdit = (calculation: Calculation) => {
    setEditingCalculation(calculation);
    setFormData({
      categoryId: calculation.categoryId,
      title: calculation.title,
      slug: calculation.slug,
      description: calculation.description || '',
      calculationType: calculation.calculationType || 'custom_html',
      formula: calculation.formula || '{}',
      fields: calculation.fields || '[]',
      explanation: calculation.explanation || '',
      exampleData: calculation.exampleData || '',
      showJournalEntry: calculation.showJournalEntry || false,
      journalTemplate: calculation.journalTemplate || '',
      featured: calculation.featured || false,
      order: calculation.order || 0,
      metaTitle: calculation.metaTitle || '',
      metaDescription: calculation.metaDescription || '',
      keywords: calculation.keywords || '',
      customHtml: calculation.customHtml || '',
      badge: (calculation.badge as 'new' | 'popular' | 'editor_pick' | null) || null,
      mainImage: calculation.mainImage || null,
    });

    // Parse blocks from explanation if exists
    try {
      if (calculation.explanation && calculation.explanation.startsWith('[')) {
        const parsedBlocks = JSON.parse(calculation.explanation);
        setBlocks(parsedBlocks);
        setUseGutenberg(true);
      } else {
        setUseGutenberg(false);
      }
    } catch {
      setUseGutenberg(false);
    }

    // Load images for this calculation
    loadCalculationImages(calculation.id);

    // Load related articles for this calculation
    loadRelatedArticles(calculation.id);

    // Load available blog posts for this category
    if (calculation.categoryId) {
      loadAvailableBlogPosts(calculation.categoryId);
    }

    setDialogOpen(true);
  };

  const loadCalculationImages = async (calcId: string) => {
    try {
      const response = await fetch(`/api/media/calculation/${calcId}`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setImages(data.images || []);
        const mainImg = data.images?.find((img: any) => img.isMain);
        setMainImage(mainImg?.url || null);
      }
    } catch (error) {
      console.error('Failed to load images:', error);
    }
  };

  const loadRelatedArticles = async (calcId: string) => {
    try {
      const response = await fetch(`/api/calculations/${calcId}/related-articles`);
      if (response.ok) {
        const data = await response.json();
        setRelatedArticles(data || []);
        console.log('[loadRelatedArticles] Calculation ID:', calcId);
        console.log('[loadRelatedArticles] Loaded articles count:', data?.length || 0);
        console.log('[loadRelatedArticles] Loaded articles:', data);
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
        console.log('[Blog Posts] Category not found:', categoryId);
        setAvailableBlogPosts([]);
        return;
      }

      // Fetch all published blog posts and filter client-side
      const response = await fetch('/api/blog-posts/all');
      if (response.ok) {
        const allPosts = await response.json();
        console.log('[Blog Posts] Raw posts from API:', allPosts?.length, 'posts');
        if (allPosts?.length > 0) {
          console.log('[Blog Posts] First post sample:', allPosts[0]);
        }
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
        console.log(
          `[Blog Posts] Loaded ${filtered.length} posts for category "${category.name}" out of ${allPosts?.length || 0} total`,
        );
        if (filtered.length > 0) {
          console.log('[Blog Posts] Sample filtered post:', filtered[0]);
        }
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
        selectedIds={selectedIds}
        onSearchChange={setSearchTerm}
        onCategoryFilterChange={setCategoryFilter}
        onFeaturedFilterChange={setFeaturedFilter}
        onResetFilters={() => {
          setSearchTerm('');
          setCategoryFilter('all');
          setFeaturedFilter('all');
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
        calculationId={editingCalculation?.id || null}
        images={images}
        mainImage={mainImage}
        onImagesChange={setImages}
        onMainImageChange={setMainImage}
        relatedArticles={relatedArticles}
        availableBlogPosts={availableBlogPosts}
        onRelatedArticlesChange={(ids) => {
          console.log('[onRelatedArticlesChange] Called with IDs:', ids);
          console.log('[onRelatedArticlesChange] Current relatedArticles:', relatedArticles);
          console.log(
            '[onRelatedArticlesChange] Available blog posts:',
            availableBlogPosts.length,
            'posts',
          );

          const selected = ids
            .map((id) => {
              const existing = relatedArticles.find((a) => a.blogPostId === id);
              if (existing) {
                console.log('[onRelatedArticlesChange] Found existing:', existing.title);
                return existing;
              }
              const post = availableBlogPosts.find((p) => p.id === id);
              if (post) {
                console.log('[onRelatedArticlesChange] Found new post:', post.title);
                return { id: '', blogPostId: post.id, title: post.title, slug: post.slug };
              }
              console.warn('[onRelatedArticlesChange] ❌ Could not find post with id:', id);
              return null;
            })
            .filter(Boolean) as typeof relatedArticles;

          console.log(
            '[onRelatedArticlesChange] Final selected articles:',
            selected.length,
            selected,
          );
          setRelatedArticles(selected);
        }}
      />
    </div>
  );
}
