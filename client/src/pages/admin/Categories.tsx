import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { Category, InsertCategory } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { CategoryHeader, CategoryList, CategoryForm } from './category-components';

export default function AdminCategories() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formData, setFormData] = useState<Partial<InsertCategory>>({
    name: '',
    slug: '',
    description: '',
    icon: '',
    order: 0,
    metaTitle: '',
    metaDescription: '',
    keywords: '',
  });

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCategory) => {
      return apiRequest('POST', '/api/categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: 'Kategori oluşturuldu' });
      resetForm();
    },
    onError: (error) => {
      console.error('Create error:', error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCategory> }) => {
      return apiRequest('PATCH', `/api/categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: 'Kategori güncellendi' });
      resetForm();
    },
    onError: (error) => {
      console.error('Update error:', error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/categories/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: 'Kategori silindi' });
    },
    onError: (error) => {
      console.error('Delete error:', error);
    },
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return Promise.all(ids.map((id) => apiRequest('DELETE', `/api/categories/${id}`, {})));
    },
    onSuccess: (_data, ids) => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      setSelectedIds([]);
      toast({
        title: 'Toplu Silme Tamamlandı',
        description: `${ids.length} kategori silindi`,
      });
    },
    onError: (error) => {
      console.error('Bulk delete error:', error);
      toast({
        title: 'Hata',
        description: 'Bazı kategoriler silinemedi',
        variant: 'destructive',
      });
    },
  });

  // Selection helpers
  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.length === categories?.length ? [] : (categories?.map((c) => c.id) ?? []),
    );
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      icon: '',
      order: 0,
      metaTitle: '',
      metaDescription: '',
      keywords: '',
    });
    setEditingCategory(null);
    setDialogOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: formData as InsertCategory });
    } else {
      createMutation.mutate(formData as InsertCategory);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      icon: category.icon || '',
      order: category.order || 0,
      metaTitle: category.metaTitle || '',
      metaDescription: category.metaDescription || '',
      keywords: category.keywords || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-8">
      <CategoryHeader
        categoryCount={categories?.length || 0}
        onAddClick={() => setDialogOpen(true)}
      />

      <CategoryList
        categories={categories}
        isLoading={isLoading}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onToggleSelectAll={toggleSelectAll}
        onBulkDelete={(ids) => bulkDeleteMutation.mutate(ids)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <CategoryForm
        open={dialogOpen}
        editingCategory={editingCategory}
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
