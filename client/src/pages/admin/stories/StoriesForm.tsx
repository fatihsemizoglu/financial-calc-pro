import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Upload,
  Link as LinkIcon,
  X,
  Loader2,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import type { StoryListItem } from './StoriesList';

interface StoriesFormProps {
  open: boolean;
  editingStory: StoryListItem | null;
  formData: {
    title: string;
    description: string;
    imageUrl: string;
    link: string;
    storyType: 'custom' | 'featured-calculator';
    calculatorId: string;
  };
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onFormDataChange: (data: StoriesFormProps['formData']) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function StoriesForm({
  open,
  editingStory,
  formData,
  isPending,
  onOpenChange,
  onFormDataChange,
  onSubmit,
  onReset,
}: StoriesFormProps) {
  const [imageInputMode, setImageInputMode] = useState<'url' | 'upload'>(
    formData.imageUrl.startsWith('data:') ? 'upload' : 'url',
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Dosya boyutu 5MB'dan küçük olmalıdır.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      onFormDataChange({ ...formData, imageUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const titleError = !formData.title.trim();
  const imageError = !formData.imageUrl.trim();
  const canSubmit = !titleError && !imageError && !isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onReset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl border-0 shadow-2xl bg-white [&>button]:hidden">
        <DialogTitle className="sr-only">
          {editingStory ? 'Hikayeyi Düzenle' : 'Yeni Hikaye Oluştur'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {editingStory ? 'Mevcut hikayeyi düzenleyin' : 'Yeni bir hikaye oluşturun'}
        </DialogDescription>

        {/* Gradient Header — Dashboard style with rose/pink/fuchsia */}
        <div className="relative flex-shrink-0 bg-gradient-to-br from-rose-700 via-pink-700 to-fuchsia-700 p-6 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-br from-rose-400/40 to-pink-400/40 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-gradient-to-tr from-fuchsia-400/30 to-rose-400/30 rounded-full blur-3xl"></div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="p-3 bg-white/20 backdrop-blur-xl rounded-xl border border-white/20"
              >
                {editingStory ? (
                  <Pencil className="h-7 w-7 text-white" />
                ) : (
                  <Plus className="h-7 w-7 text-white" />
                )}
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-rose-100 to-pink-100 bg-clip-text text-transparent">
                  {editingStory ? 'Hikayeyi Düzenle' : 'Yeni Hikaye Oluştur'}
                </h2>
                <p className="text-rose-200/80 text-sm">Hikaye bilgilerini girin</p>
              </div>
            </div>

            <button
              onClick={onReset}
              className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-all duration-200 group"
              aria-label="Kapat"
            >
              <X className="h-5 w-5 text-white/90 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (canSubmit) onSubmit();
            }}
            className="p-6 space-y-5"
          >
            {/* Başlık */}
            <div className="space-y-2">
              <Label htmlFor="story-title">
                Başlık <span className="text-red-500 ml-0.5">*</span>
              </Label>
              <Input
                id="story-title"
                value={formData.title}
                onChange={(e) => onFormDataChange({ ...formData, title: e.target.value })}
                required
                maxLength={200}
                placeholder="Hikaye başlığı"
                className={`rounded-lg ${
                  titleError
                    ? 'bg-red-50 border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'bg-slate-50 border-slate-200 focus:border-rose-500 focus:ring-rose-500'
                }`}
              />
            </div>

            {/* Açıklama */}
            <div className="space-y-2">
              <Label htmlFor="story-description">Açıklama</Label>
              <Textarea
                id="story-description"
                value={formData.description}
                onChange={(e) =>
                  onFormDataChange({ ...formData, description: e.target.value })
                }
                placeholder="Hikaye açıklaması (opsiyonel)"
                rows={2}
                maxLength={500}
                className="bg-slate-50 border-slate-200 focus:border-rose-500 focus:ring-rose-500 resize-none rounded-lg"
              />
            </div>

            {/* Hikaye Türü */}
            <div className="space-y-2">
              <Label htmlFor="story-type">Hikaye Türü</Label>
              <Select
                value={formData.storyType}
                onValueChange={(value: 'custom' | 'featured-calculator') =>
                  onFormDataChange({ ...formData, storyType: value })
                }
              >
                <SelectTrigger className="rounded-lg bg-slate-50 border-slate-200 focus:border-rose-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-rose-500" />
                      Özel İçerik
                    </div>
                  </SelectItem>
                  <SelectItem value="featured-calculator">
                    <div className="flex items-center gap-2">
                      <span>📊</span>
                      Öne Çıkan Hesaplama
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Resim */}
            <div className="space-y-2">
              <Label>
                Resim <span className="text-red-500 ml-0.5">*</span>
              </Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-sm font-medium transition-colors ${
                    imageInputMode === 'url'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  URL ile
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  className={`flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-sm font-medium transition-colors ${
                    imageInputMode === 'upload'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Dosya Yükle
                </button>
              </div>

              {imageInputMode === 'url' ? (
                <Input
                  type="url"
                  value={formData.imageUrl.startsWith('data:') ? '' : formData.imageUrl}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, imageUrl: e.target.value })
                  }
                  placeholder="https://example.com/image.jpg"
                  className="mt-2 rounded-lg"
                />
              ) : (
                <div className="mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="story-image-upload"
                  />
                  <label
                    htmlFor="story-image-upload"
                    className="flex items-center justify-center gap-2 h-20 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-rose-500 hover:bg-rose-50/50 text-sm text-slate-600"
                  >
                    <Upload className="h-4 w-4" />
                    Dosya seç (max 5MB)
                  </label>
                </div>
              )}

              {formData.imageUrl && (
                <div className="mt-2 relative inline-block">
                  <img
                    src={formData.imageUrl}
                    alt="Önizleme"
                    className="h-24 w-auto object-cover rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => onFormDataChange({ ...formData, imageUrl: '' })}
                    className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-500 rounded-full text-white hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Bağlantı */}
            <div className="space-y-2">
              <Label htmlFor="story-link">Bağlantı (opsiyonel)</Label>
              <Input
                id="story-link"
                type="url"
                value={formData.link}
                onChange={(e) => onFormDataChange({ ...formData, link: e.target.value })}
                placeholder="https://..."
                className="bg-slate-50 border-slate-200 focus:border-rose-500 focus:ring-rose-500 rounded-lg"
              />
              <p className="text-xs text-slate-500">
                Hikayeye tıklandığında bu bağlantı açılacak
              </p>
            </div>
          </form>
        </div>

        {/* Fixed Footer */}
        <div className="flex-shrink-0 border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onReset}
              disabled={isPending}
              className="rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4 mr-1.5" />
              İptal
            </Button>
            <Button
              type="submit"
              onClick={onSubmit}
              disabled={!canSubmit}
              className="rounded-lg text-white shadow-lg transition-all bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 shadow-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-1.5" />
                  {editingStory ? 'Güncelle' : 'Oluştur'}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
