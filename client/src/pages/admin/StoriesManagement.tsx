import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Edit2,
  Trash2,
  Upload,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Link as LinkIcon,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

interface Story {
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

export default function StoriesManagement() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageInputMode, setImageInputMode] = useState<'url' | 'upload'>('url');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    link: '',
    storyType: 'custom' as 'custom' | 'featured-calculator',
    calculatorId: '',
  });

  const { data: stories, isLoading } = useQuery<Story[]>({
    queryKey: ['/api/stories/admin/all'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Story>) => {
      return apiRequest('POST', '/api/stories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/stories/admin/all'] });
      toast({ title: 'Hikaye oluşturuldu', description: 'Hikaye başarıyla eklendi.' });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: 'Hata',
        description: error?.message || 'Hikaye oluşturma başarısız',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Story> }) => {
      return apiRequest('PUT', `/api/stories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/stories/admin/all'] });
      toast({ title: 'Hikaye güncellendi', description: 'Hikaye başarıyla güncellendi.' });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: 'Hata',
        description: error?.message || 'Hikaye güncelleme başarısız',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/stories/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/stories/admin/all'] });
      toast({ title: 'Hikaye silindi', description: 'Hikaye başarıyla silindi.' });
    },
    onError: (error: any) => {
      toast({
        title: 'Hata',
        description: error?.message || 'Hikaye silme başarısız',
        variant: 'destructive',
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('PATCH', `/api/stories/${id}/toggle`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/stories/admin/all'] });
      toast({ title: 'Durum güncellendi' });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ id, orderIndex }: { id: string; orderIndex: number }) => {
      return apiRequest('PATCH', `/api/stories/${id}/order`, { orderIndex });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/stories/admin/all'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Hata',
        description: error?.message || 'Sıra güncelleme başarısız',
        variant: 'destructive',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      link: '',
      storyType: 'custom',
      calculatorId: '',
    });
    setEditingStory(null);
    setImagePreview('');
    setDialogOpen(false);
    setImageInputMode('url');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'Hata',
          description: "Dosya boyutu 5MB'dan küçük olmalıdır.",
          variant: 'destructive',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setFormData((prev) => ({ ...prev, imageUrl: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (url: string) => {
    setFormData((prev) => ({ ...prev, imageUrl: url }));
    setImagePreview(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast({
        title: 'Hata',
        description: 'Başlık alanı zorunludur.',
        variant: 'destructive',
      });
      return;
    }
    if (!formData.imageUrl.trim()) {
      toast({
        title: 'Hata',
        description: "Resim URL'si veya dosyası zorunludur.",
        variant: 'destructive',
      });
      return;
    }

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
    setImagePreview(story.imageUrl);
    setImageInputMode(story.imageUrl.startsWith('data:') ? 'upload' : 'url');
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu hikayeyi silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleMoveUp = (story: Story) => {
    const sortedStories = [...(stories || [])].sort((a, b) => a.orderIndex - b.orderIndex);
    const index = sortedStories.findIndex((s) => s.id === story.id);
    const prevStory = sortedStories[index - 1];
    if (index > 0 && prevStory) {
      reorderMutation.mutate({
        id: story.id,
        orderIndex: prevStory.orderIndex - 1,
      });
    }
  };

  const handleMoveDown = (story: Story) => {
    const sortedStories = [...(stories || [])].sort((a, b) => a.orderIndex - b.orderIndex);
    const index = sortedStories.findIndex((s) => s.id === story.id);
    const nextStory = sortedStories[index + 1];
    if (index < sortedStories.length - 1 && nextStory) {
      reorderMutation.mutate({
        id: story.id,
        orderIndex: nextStory.orderIndex + 1,
      });
    }
  };

  const sortedStories = [...(stories || [])].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Hikayeler</h1>
          <p className="text-sm text-slate-400 mt-1">
            Anasayfada görüntülenecek Instagram tarzı hikayeleri yönetin
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            resetForm();
            setDialogOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          Yeni Hikaye
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <p className="text-sm text-slate-400">Toplam Hikaye</p>
          <p className="text-2xl font-bold text-white mt-1">{sortedStories.length}</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <p className="text-sm text-slate-400">Aktif</p>
          <p className="text-2xl font-bold text-green-400 mt-1">
            {sortedStories.filter((s) => s.isActive).length}
          </p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <p className="text-sm text-slate-400">Pasif</p>
          <p className="text-2xl font-bold text-red-400 mt-1">
            {sortedStories.filter((s) => !s.isActive).length}
          </p>
        </div>
      </div>

      {/* Stories List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
        </div>
      ) : sortedStories.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-12 text-center">
          <ImageIcon className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">Henüz hikaye yok</p>
          <button
            onClick={() => setDialogOpen(true)}
            className="mt-4 text-blue-400 hover:text-blue-300 font-medium"
          >
            İlk hikayeyi oluştur →
          </button>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  Sıra
                </th>
                <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  Resim
                </th>
                <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  Başlık
                </th>
                <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  Tür
                </th>
                <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  Durum
                </th>
                <th className="text-right text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {sortedStories.map((story, index) => (
                <motion.tr
                  key={story.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveUp(story)}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <span className="text-sm text-slate-400 w-6 text-center">{index + 1}</span>
                      <button
                        onClick={() => handleMoveDown(story)}
                        disabled={index === sortedStories.length - 1}
                        className="p-1 rounded hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <img
                      src={story.imageUrl}
                      alt={story.title}
                      className="h-12 w-12 object-cover rounded"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white">{story.title}</p>
                    {story.description && (
                      <p className="text-xs text-slate-400 truncate max-w-xs">
                        {story.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                        story.storyType === 'featured-calculator'
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}
                    >
                      {story.storyType === 'featured-calculator' ? 'Hesaplama' : 'Özel'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActiveMutation.mutate(story.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                        story.isActive
                          ? 'bg-green-500/20 text-green-300 hover:bg-green-500/30'
                          : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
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
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(story)}
                        className="p-1.5 rounded hover:bg-blue-500/20 text-blue-400 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(story.id)}
                        className="p-1.5 rounded hover:bg-red-500/20 text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dialog */}
      <AnimatePresence>
        {dialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => resetForm()}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Dialog Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-700">
                <h2 className="text-xl font-semibold text-white">
                  {editingStory ? 'Hikayeyi Düzenle' : 'Yeni Hikaye Oluştur'}
                </h2>
                <button
                  onClick={resetForm}
                  className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Dialog Body */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Başlık <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Hikaye başlığı"
                    maxLength={200}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Açıklama
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Hikaye açıklaması (opsiyonel)"
                    rows={2}
                    maxLength={500}
                  />
                </div>

                {/* Story Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Hikaye Türü
                  </label>
                  <select
                    value={formData.storyType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        storyType: e.target.value as 'custom' | 'featured-calculator',
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="custom">Özel İçerik</option>
                    <option value="featured-calculator">Öne Çıkan Hesaplama</option>
                  </select>
                </div>

                {/* Image Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Resim <span className="text-red-400">*</span>
                  </label>

                  {/* Toggle between URL and Upload */}
                  <div className="flex gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => setImageInputMode('url')}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        imageInputMode === 'url'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      <LinkIcon className="h-4 w-4" />
                      URL ile
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageInputMode('upload')}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        imageInputMode === 'upload'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      <Upload className="h-4 w-4" />
                      Dosya Yükle
                    </button>
                  </div>

                  {imageInputMode === 'url' ? (
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => handleImageUrlChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com/image.jpg"
                    />
                  ) : (
                    <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="image-input"
                      />
                      <label htmlFor="image-input" className="cursor-pointer block">
                        <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-white text-sm font-medium">
                          Dosya yüklemek için tıklayın
                        </p>
                        <p className="text-slate-400 text-xs mt-1">PNG, JPG, GIF (max 5MB)</p>
                      </label>
                    </div>
                  )}

                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="mt-3 relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-32 w-auto object-cover rounded-lg border border-slate-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview('');
                          setFormData((prev) => ({ ...prev, imageUrl: '' }));
                        }}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Link */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Bağlantı (opsiyonel)
                  </label>
                  <input
                    type="url"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                </div>

                {/* Form Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-4 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors font-medium"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createMutation.isPending || updateMutation.isPending
                      ? 'Kaydediliyor...'
                      : editingStory
                        ? 'Güncelle'
                        : 'Oluştur'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
