import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { StoriesHeader } from './stories/StoriesHeader';
import { StoriesStats } from './stories/StoriesStats';
import { StoriesList, type StoryListItem } from './stories/StoriesList';
import { StoriesForm } from './stories/StoriesForm';

type Story = StoryListItem;

const EMPTY_FORM = {
  title: '',
  description: '',
  imageUrl: '',
  link: '',
  storyType: 'custom' as 'custom' | 'featured-calculator',
  calculatorId: '',
};

export default function StoriesManagement() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);

  const { data: stories, isLoading } = useQuery<Story[]>({
    queryKey: queryKeys.admin.stories,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Story>) => apiRequest('POST', '/api/stories', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stories });
      queryClient.invalidateQueries({ queryKey: queryKeys.api.stories });
      toast({ title: 'Hikaye oluşturuldu' });
      resetForm();
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Hikaye oluşturulamadı',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Story> }) =>
      apiRequest('PUT', `/api/stories/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stories });
      queryClient.invalidateQueries({ queryKey: queryKeys.api.stories });
      toast({ title: 'Hikaye güncellendi' });
      resetForm();
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Hikaye güncellenemedi',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest('DELETE', `/api/stories/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stories });
      queryClient.invalidateQueries({ queryKey: queryKeys.api.stories });
      toast({ title: 'Hikaye silindi' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Hikaye silinemedi',
        variant: 'destructive',
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => apiRequest('PATCH', `/api/stories/${id}/toggle`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stories });
      queryClient.invalidateQueries({ queryKey: queryKeys.api.stories });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, orderIndex }: { id: string; orderIndex: number }) =>
      apiRequest('PATCH', `/api/stories/${id}/order`, { orderIndex }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stories });
      queryClient.invalidateQueries({ queryKey: queryKeys.api.stories });
    },
  });

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingStory(null);
    setDialogOpen(false);
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.imageUrl.trim()) return;

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      imageUrl: formData.imageUrl.trim(),
      link: formData.link.trim() || undefined,
      storyType: formData.storyType,
      calculatorId: formData.calculatorId || undefined,
      orderIndex: editingStory ? editingStory.orderIndex : stories?.length || 0,
    };

    if (editingStory) {
      updateMutation.mutate({ id: editingStory.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (story: Story) => {
    setEditingStory(story);
    setFormData({
      title: story.title,
      description: story.description || '',
      imageUrl: story.imageUrl,
      link: story.link || '',
      storyType: story.storyType,
      calculatorId: story.calculatorId || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu hikayeyi silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleMoveUp = (story: Story) => {
    const sorted = [...(stories || [])].sort((a, b) => a.orderIndex - b.orderIndex);
    const idx = sorted.findIndex((s) => s.id === story.id);
    const prev = sorted[idx - 1];
    if (idx > 0 && prev) {
      reorderMutation.mutate({ id: story.id, orderIndex: prev.orderIndex - 1 });
    }
  };

  const handleMoveDown = (story: Story) => {
    const sorted = [...(stories || [])].sort((a, b) => a.orderIndex - b.orderIndex);
    const idx = sorted.findIndex((s) => s.id === story.id);
    const next = sorted[idx + 1];
    if (idx < sorted.length - 1 && next) {
      reorderMutation.mutate({ id: story.id, orderIndex: next.orderIndex + 1 });
    }
  };

  const totalCount = stories?.length || 0;
  const activeCount = stories?.filter((s) => s.isActive).length || 0;
  const inactiveCount = stories?.filter((s) => !s.isActive).length || 0;

  return (
    <div className="space-y-6">
      <StoriesHeader
        activeCount={activeCount}
        onAddClick={() => {
          resetForm();
          setDialogOpen(true);
        }}
      />

      <StoriesStats
        totalCount={totalCount}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
      />

      <StoriesList
        stories={stories}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActive={(id) => toggleMutation.mutate(id)}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
      />

      <StoriesForm
        open={dialogOpen}
        editingStory={editingStory}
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
