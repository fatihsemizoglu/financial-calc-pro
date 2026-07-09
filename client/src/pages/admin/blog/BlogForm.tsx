import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  FileText,
  X,
  Sparkles,
  Upload,
  Loader2,
  Clock,
  Eye,
  Send,
  Save,
} from 'lucide-react';
import { slugify } from '@/lib/slugify';
import { CalculationResultEditor } from '@/components/CalculationResultEditor';
import SEOAnalyzer from '@/components/SEOAnalyzer';
import { ContentReadinessIndicator } from '@/components/ContentReadinessIndicator';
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
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useFormValidation } from '@/hooks/useFormValidation';
import type { BlogPost, InsertBlogPost, Category } from '@shared/schema';

interface BlogFormProps {
  open: boolean;
  editingBlog: BlogPost | null;
  categories: Category[] | undefined;
  formData: Partial<InsertBlogPost>;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onFormDataChange: (data: Partial<InsertBlogPost>) => void;
  onSubmit: (data: Partial<InsertBlogPost>) => Promise<void>;
  onReset: () => void;
}

// Helper: HTML taglerini temizle
const stripHtmlTags = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

// Helper: Metinden anahtar kelimeleri çıkar
const extractKeywords = (text: string): string => {
  const cleanText = stripHtmlTags(text).toLowerCase();
  const stopWords = new Set([
    've',
    'veya',
    'ile',
    'için',
    'olan',
    'bir',
    'bu',
    'şu',
    'o',
    'the',
    'and',
    'or',
    'for',
    'with',
    'that',
    'this',
    'is',
    'are',
    'bir',
    'de',
    'da',
    'ki',
    'ne',
    'nasıl',
    'neden',
    'how',
    'what',
    'why',
    'when',
    'where',
    'who',
    'which',
  ]);

  const words = cleanText
    .replace(/[^\w\söçşığüÖÇŞİĞÜ]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word));

  const wordCount: Record<string, number> = {};
  words.forEach((word) => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });

  return Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word)
    .join(', ');
};

// Helper: Açıklamadan özet oluştur
const generateExcerpt = (content: string, maxLength: number = 160): string => {
  const cleanText = stripHtmlTags(content);
  if (cleanText.length <= maxLength) return cleanText;
  return cleanText.substring(0, maxLength).trim() + '...';
};

// Helper: İçerikten SEO alanlarını otomatik oluştur
const generateSeoFromContent = (
  content: string,
  title: string,
  existingSeoTitle?: string,
  existingSeoDescription?: string,
  existingSeoKeywords?: string,
  existingMetaTitle?: string,
  existingMetaDescription?: string,
): { seoTitle: string; seoDescription: string; seoKeywords: string; metaTitle: string; metaDescription: string } => {
  const cleanContent = stripHtmlTags(content);
  const seoTitle = existingSeoTitle || title || cleanContent.substring(0, 60).trim();
  const seoDescription = existingSeoDescription || generateExcerpt(content, 155);
  const seoKeywords = existingSeoKeywords || extractKeywords(content);
  const metaTitle = existingMetaTitle || seoTitle;
  const metaDescription = existingMetaDescription || seoDescription;
  return { seoTitle, seoDescription, seoKeywords, metaTitle, metaDescription };
};

export function BlogForm({
  open,
  editingBlog,
  categories,
  formData,
  isPending,
  onOpenChange,
  onFormDataChange,
  onSubmit,
  onReset,
}: BlogFormProps) {
  const validation = useFormValidation();
  const draftKey = editingBlog ? `blog-draft-${editingBlog.id}` : 'blog-draft-new';
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  // Load draft on open (for new posts only) - DISABLED
  // Draft loading removed to prevent stale data issues

  // Auto-save draft on change
  useEffect(() => {
    if (!editingBlog && open && (formData.title || formData.content)) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem(
            draftKey,
            JSON.stringify({
              title: formData.title,
              slug: formData.slug,
              excerpt: formData.excerpt,
              content: formData.content,
              author: formData.author,
              featuredImage: formData.featuredImage,
              seoTitle: formData.seoTitle,
              seoDescription: formData.seoDescription,
              seoKeywords: formData.seoKeywords,
              metaTitle: formData.metaTitle,
              metaDescription: formData.metaDescription,
            }),
          );
        } catch {
          /* ignore */
        }
      }, 1000); // Debounce 1s
      return () => clearTimeout(timer);
    }
    return () => {};
  }, [formData, open, editingBlog, draftKey]);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      onReset();
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all required fields
    const isValid = validation.validate({
      title: formData.title || null,
      slug: formData.slug || null,
      category: formData.category || null,
    });

    validation.touchAll(['title', 'slug', 'category']);

    if (!isValid) {
      return;
    }

    return onSubmit(formData).then(() => {
      // Clear draft on successful publish
      if (!editingBlog) {
        localStorage.removeItem(draftKey);
      }
    });
  };

  const handleReset = () => {
    validation.resetValidation();
    onReset();
  };

  // Başlık değiştiğinde slug ve SEO'yu otomatik güncelle
  const handleTitleChange = useCallback(
    (title: string) => {
      const seoData = generateSeoFromContent(
        formData.content || '',
        title,
        formData.seoTitle || undefined,
        formData.seoDescription || undefined,
        formData.seoKeywords || undefined,
        formData.metaTitle || undefined,
        formData.metaDescription || undefined,
      );

      onFormDataChange({
        ...formData,
        title,
        slug: slugify(title),
        seoTitle: seoData.seoTitle,
        metaTitle: seoData.metaTitle,
      });
    },
    [formData, onFormDataChange],
  );

  // İçerik değiştiğinde özet ve SEO'yu otomatik güncelle (sadece boşsa)
  const handleContentChange = useCallback(
    (content: string) => {
      // Özeti içerikten otomatik oluştur
      const newExcerpt = generateExcerpt(content, 200);

      // SEO verilerini sadece boşsa içerikten oluştur
      const updates: Partial<InsertBlogPost> = {
        content,
        excerpt: newExcerpt,
      };

      // SEO alanlarını sadece boşsa otomatik oluştur
      if (!formData.seoTitle && formData.title) {
        updates.seoTitle = formData.title.substring(0, 60);
      }
      if (!formData.metaTitle && formData.title) {
        updates.metaTitle = formData.title.substring(0, 60);
      }
      if (!formData.seoDescription) {
        updates.seoDescription = newExcerpt.substring(0, 155);
      }
      if (!formData.metaDescription) {
        updates.metaDescription = newExcerpt.substring(0, 155);
      }
      if (!formData.seoKeywords) {
        updates.seoKeywords = extractKeywords(content);
      }

      onFormDataChange({
        ...formData,
        ...updates,
      });
    },
    [formData, onFormDataChange],
  );

  // Dosya yükleme fonksiyonu
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Yayınlama durumu
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(undefined);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Dosya tipi kontrolü
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Geçersiz dosya türü. Sadece JPEG, PNG, GIF ve WebP yükleyebilirsiniz.');
      return;
    }

    // Dosya boyutu kontrolü (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Dosya boyutu çok büyük. Maksimum 5MB yükleyebilirsiniz.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', file);

      const response = await fetch('/api/admin/media', {
        method: 'POST',
        body: formDataToSend,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Yükleme başarısız');
      }

      const data = await response.json();
      onFormDataChange({ ...formData, featuredImage: data.url });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Yükleme başarısız');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden"
        aria-labelledby="blog-dialog-title"
      >
        <DialogTitle id="blog-dialog-title" className="sr-only">
          {editingBlog ? 'Blog Yazısı Düzenle' : 'Yeni Blog Yazısı'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {editingBlog ? 'Mevcut blog yazısını düzenleyin' : 'Yeni bir blog yazısı oluşturun'}
        </DialogDescription>
        {/* Fixed Gradient Header - Indigo/Blue theme for Blog section */}
        <div className="relative flex-shrink-0 bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-700 p-6 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-br from-indigo-400/40 to-blue-400/40 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-gradient-to-tr from-cyan-400/30 to-blue-400/30 rounded-full blur-3xl"></div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="p-3 bg-white/20 backdrop-blur-xl rounded-xl border border-white/20"
              >
                {editingBlog ? (
                  <Pencil className="h-7 w-7 text-white" />
                ) : (
                  <Plus className="h-7 w-7 text-white" />
                )}
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-100 bg-clip-text text-transparent">
                  {editingBlog ? 'Blog Yazısı Düzenle' : 'Yeni Blog Yazısı'}
                </h2>
                <p className="text-blue-200/80 text-sm">Blog yazısı bilgilerini girin</p>
              </div>
            </div>

            {/* Custom X Button */}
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
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Başlık, Kategori, Slug - CalcForm sıralaması */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="flex items-center justify-between">
                  <span>
                    Başlık <span className="text-red-500 ml-0.5">*</span>
                  </span>
                  {validation.isFieldValid('title') && (
                    <span className="text-xs text-emerald-600 flex items-center gap-0.5">
                      ✓ Geçerli
                    </span>
                  )}
                </Label>
                <Input
                  id="title"
                  value={formData.title || ''}
                  onChange={(e) => {
                    handleTitleChange(e.target.value);
                    if (e.target.value.trim()) validation.clearFieldError('title');
                    validation.touchField('title');
                  }}
                  onBlur={() => {
                    validation.touchField('title');
                    if (!(formData.title || '').trim())
                      validation.setFieldError('title', 'Başlık zorunludur');
                  }}
                  required
                  data-testid="input-title"
                  className={`rounded-lg transition-all ${
                    validation.isFieldInvalid('title')
                      ? 'bg-red-50 border-red-300 focus:border-red-500 focus:ring-red-500'
                      : validation.isFieldValid('title')
                        ? 'bg-emerald-50 border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500'
                        : 'bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500'
                  }`}
                />
                {validation.isFieldInvalid('title') && (
                  <p className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                    ⚠ {validation.getFieldError('title')}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">
                  Kategori <span className="text-red-500 ml-0.5">*</span>
                </Label>
                <Select
                  value={formData.category || ''}
                  onValueChange={(value) => {
                    const selectedCategory = categories?.find((c) => c.name === value);
                    onFormDataChange({
                      ...formData,
                      category: value,
                      categorySlug: slugify(value),
                      categoryId: selectedCategory?.id || null,
                    });
                    validation.touchField('category');
                    if (value) validation.clearFieldError('category');
                  }}
                  onOpenChange={() => {
                    validation.touchField('category');
                    if (!(formData.category || '').trim())
                      validation.setFieldError('category', 'Kategori seçilmelidir');
                  }}
                >
                  <SelectTrigger
                    data-testid="select-category"
                    className={`rounded-lg transition-all ${
                      validation.isFieldInvalid('category')
                        ? 'bg-red-50 border-red-300 focus:border-red-500'
                        : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
                    }`}
                  >
                    <SelectValue placeholder="Kategori seçin" />
                  </SelectTrigger>
                  <SelectContent className="rounded-lg">
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {validation.isFieldInvalid('category') && (
                  <p className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                    ⚠ {validation.getFieldError('category')}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">
                Slug <span className="text-red-500 ml-0.5">*</span>
              </Label>
              <Input
                id="slug"
                value={formData.slug || ''}
                onChange={(e) => {
                  onFormDataChange({ ...formData, slug: e.target.value });
                  if (e.target.value.trim()) validation.clearFieldError('slug');
                  validation.touchField('slug');
                }}
                onBlur={() => {
                  validation.touchField('slug');
                  if (!(formData.slug || '').trim())
                    validation.setFieldError('slug', 'Slug zorunludur');
                }}
                required
                data-testid="input-slug"
                className={`rounded-lg transition-all ${
                  validation.isFieldInvalid('slug')
                    ? 'bg-red-50 border-red-300 focus:border-red-500 focus:ring-red-500'
                    : validation.isFieldValid('slug')
                      ? 'bg-emerald-50 border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500'
                      : 'bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500'
                }`}
              />
              {validation.isFieldInvalid('slug') && (
                <p className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                  ⚠ {validation.getFieldError('slug')}
                </p>
              )}
            </div>

            {/* Özet ve İçerik */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="excerpt" className="flex items-center gap-2">
                  Özet
                  <span className="text-xs text-indigo-600 font-normal bg-indigo-50 px-2 py-0.5 rounded">
                    <Sparkles className="h-3 w-3 inline mr-1" />
                    Otomatik oluşturulur
                  </span>
                </Label>
                <Textarea
                  id="excerpt"
                  rows={3}
                  value={formData.excerpt || ''}
                  onChange={(e) => onFormDataChange({ ...formData, excerpt: e.target.value })}
                  data-testid="input-excerpt"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 resize-none rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">İçerik *</Label>
                <CalculationResultEditor
                  content={formData.content || ''}
                  onChange={handleContentChange}
                />
                <ContentReadinessIndicator content={formData.content || ''} />
              </div>
            </div>

            {/* Yazar ve Görsel URL */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="author">Yazar</Label>
                <Input
                  id="author"
                  value={formData.author || ''}
                  onChange={(e) => onFormDataChange({ ...formData, author: e.target.value })}
                  data-testid="input-author"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg"
                />
              </div>
              {/* Görsel URL ve Dosya Yükleme */}
              <div className="space-y-3">
                <Label htmlFor="featuredImage">Görsel</Label>
                <div className="flex gap-3">
                  <Input
                    id="featuredImage"
                    value={formData.featuredImage || ''}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, featuredImage: e.target.value })
                    }
                    placeholder="URL girin veya dosya yükleyin"
                    data-testid="input-image"
                    className="flex-1 bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border-indigo-200 hover:bg-indigo-50"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Yükleniyor...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Dosya Yükle
                      </>
                    )}
                  </Button>
                </div>
                {uploadError && (
                  <p className="text-sm text-red-500 bg-red-50 p-2 rounded-lg">{uploadError}</p>
                )}
                {formData.featuredImage && (
                  <div className="relative inline-block">
                    <img
                      src={formData.featuredImage}
                      alt="Öne çıkan görsel"
                      className="h-32 w-auto object-cover rounded-lg border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => onFormDataChange({ ...formData, featuredImage: '' })}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* SEO Ayarları - Otomatik Oluşturulan */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">SEO Ayarları</h4>
                <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  İçerikten otomatik oluşturulur
                </span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="seoTitle">SEO Başlık</Label>
                <Input
                  id="seoTitle"
                  value={formData.seoTitle || ''}
                  onChange={(e) => onFormDataChange({ ...formData, seoTitle: e.target.value })}
                  placeholder="Arama motorlarında görünecek başlık"
                  data-testid="input-meta-title"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seoDescription">SEO Açıklama</Label>
                <Textarea
                  id="seoDescription"
                  rows={2}
                  value={formData.seoDescription || ''}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, seoDescription: e.target.value })
                  }
                  placeholder="Arama motorlarında görünecek açıklama"
                  data-testid="input-meta-description"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 resize-none rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seoKeywords">SEO Anahtar Kelimeler</Label>
                <Input
                  id="seoKeywords"
                  value={formData.seoKeywords || ''}
                  onChange={(e) => onFormDataChange({ ...formData, seoKeywords: e.target.value })}
                  placeholder="anahtar, kelimeler, buraya"
                  data-testid="input-meta-keywords"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg"
                />
              </div>
              <div className="pt-2 border-t border-dashed border-slate-200">
                <p className="text-xs text-slate-400 mb-2">AI / Sosyal Medya için ek meta alanları</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Başlık (AI/Sosyal Medya)</Label>
                <Input
                  id="metaTitle"
                  value={formData.metaTitle || ''}
                  onChange={(e) => onFormDataChange({ ...formData, metaTitle: e.target.value })}
                  placeholder="AI ve sosyal medyada görünecek başlık"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Açıklama (AI/Sosyal Medya)</Label>
                <Textarea
                  id="metaDescription"
                  rows={2}
                  value={formData.metaDescription || ''}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, metaDescription: e.target.value })
                  }
                  placeholder="AI ve sosyal medyada görünecek açıklama"
                  className="bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 resize-none rounded-lg"
                />
              </div>
              <SEOAnalyzer
                data={{
                  title: formData.metaTitle || formData.seoTitle || formData.title || '',
                  description:
                    formData.metaDescription || formData.seoDescription || formData.excerpt || '',
                  content: formData.content || formData.excerpt || '',
                  keywords: formData.seoKeywords || formData.keywords || '',
                }}
              />
            </div>

            {/* Rozet Seçimi */}
            <div className="space-y-3 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-100">
              <Label className="text-sm font-semibold text-indigo-800">Rozet Seçimi</Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={formData.badge === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onFormDataChange({ ...formData, badge: null })}
                  className={
                    formData.badge === null
                      ? 'bg-slate-600 hover:bg-slate-700 rounded-lg'
                      : 'rounded-lg'
                  }
                >
                  Rozet Yok
                </Button>
                <Button
                  type="button"
                  variant={formData.badge === 'new' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onFormDataChange({ ...formData, badge: 'new' })}
                  className={
                    formData.badge === 'new'
                      ? 'bg-emerald-500 hover:bg-emerald-600 rounded-lg'
                      : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 rounded-lg'
                  }
                >
                  <span className="mr-1">✨</span> Yeni
                </Button>
                <Button
                  type="button"
                  variant={formData.badge === 'popular' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onFormDataChange({ ...formData, badge: 'popular' })}
                  className={
                    formData.badge === 'popular'
                      ? 'bg-orange-500 hover:bg-orange-600 rounded-lg'
                      : 'border-orange-300 text-orange-700 hover:bg-orange-50 rounded-lg'
                  }
                >
                  <span className="mr-1">🔥</span> Popüler
                </Button>
                <Button
                  type="button"
                  variant={formData.badge === 'editor_pick' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onFormDataChange({ ...formData, badge: 'editor_pick' })}
                  className={
                    formData.badge === 'editor_pick'
                      ? 'bg-violet-500 hover:bg-violet-600 rounded-lg'
                      : 'border-violet-300 text-violet-700 hover:bg-violet-50 rounded-lg'
                  }
                >
                  <span className="mr-1">⭐</span> Editörün Seçimi
                </Button>
              </div>
            </div>

            {/* Öne Çıkan Switch */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Sparkles className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <Label
                    htmlFor="featured"
                    className="text-sm font-semibold text-amber-800 cursor-pointer"
                  >
                    Öne Çıkan
                  </Label>
                  <p className="text-xs text-amber-600">
                    Blog sayfasında öne çıkan olarak görünecek
                  </p>
                </div>
              </div>
              <Switch
                id="featured"
                checked={formData.featured ?? false}
                onCheckedChange={(checked) => onFormDataChange({ ...formData, featured: checked })}
                data-testid="switch-featured"
              />
            </div>
          </form>
        </div>

        {/* Fixed Footer Buttons */}
        <div className="flex-shrink-0 border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left side - Schedule */}
            <Popover open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`rounded-lg transition-all ${scheduledDate ? 'border-emerald-500 text-emerald-600 bg-emerald-50' : 'border-slate-300'}`}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  {scheduledDate ? new Date(scheduledDate).toLocaleDateString('tr-TR') : 'Planla'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={scheduledDate}
                  onSelect={setScheduledDate}
                  initialFocus
                  disabled={(date) => date < new Date()}
                />
                {scheduledDate && (
                  <div className="p-3 border-t flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setScheduledDate(undefined)}>
                      Temizle
                    </Button>
                    <Button size="sm" onClick={() => setIsScheduleOpen(false)}>
                      Seç
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            {/* Right side - Actions */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPreview(true)}
                disabled={!formData.title && !formData.content}
                className="rounded-lg text-slate-600 hover:bg-slate-50"
              >
                <Eye className="h-4 w-4 mr-1.5" />
                Önizle
              </Button>
              {!editingBlog && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTemplates(true)}
                  className="rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  <FileText className="h-4 w-4 mr-1.5" />
                  Şablonlar
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                disabled={isPending}
                className="rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4 mr-1.5" />
                İptal
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  const submitFormData = {
                    ...formData,
                    published: false,
                    scheduledAt: undefined,
                  };
                  await onSubmit(submitFormData);
                }}
                disabled={isPending}
                className="rounded-lg border-slate-300 hover:bg-slate-50 text-slate-700"
              >
                <Save className="h-4 w-4 mr-1.5" />
                Taslak Kaydet
              </Button>
              <Button
                type="button"
                onClick={async () => {
                  const submitFormData = {
                    ...formData,
                    published: scheduledDate ? false : true,
                    scheduledAt: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
                  };
                  await onSubmit(submitFormData);
                }}
                disabled={isPending}
                className={`rounded-lg text-white shadow-lg transition-all ${
                  scheduledDate
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/20'
                    : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-indigo-500/20'
                }`}
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    Kaydediliyor...
                  </>
                ) : scheduledDate ? (
                  <>
                    <Clock className="h-4 w-4 mr-1.5" />
                    Planla ve Kaydet
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1.5" />
                    {editingBlog ? 'Güncelle' : 'Yayınla'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>

      {/* Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden">
          <DialogTitle className="sr-only">Blog Önizleme</DialogTitle>
          <DialogDescription className="sr-only">
            Blog yazısının nasıl görüneceğini önizleyin
          </DialogDescription>

          {/* Preview Header */}
          <div className="flex-shrink-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Eye className="h-6 w-6 text-blue-300" />
                <div>
                  <h2 className="text-xl font-bold">Önizleme</h2>
                  <p className="text-sm text-slate-300">Blog yazısının son hali</p>
                </div>
              </div>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Preview Content */}
          <div className="flex-1 overflow-y-auto p-8">
            {/* Featured Image */}
            {formData.featuredImage && (
              <div className="mb-6 rounded-xl overflow-hidden">
                <img
                  src={formData.featuredImage}
                  alt={formData.title || 'Blog görseli'}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            {/* Title */}
            {formData.title && (
              <h1 className="text-3xl font-bold text-slate-900 mb-3">{formData.title}</h1>
            )}

            {/* Meta info */}
            <div className="flex items-center gap-4 mb-6 text-sm text-slate-500">
              {formData.author && (
                <span className="flex items-center gap-1">👤 {formData.author}</span>
              )}
              {formData.category && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                  {formData.category}
                </span>
              )}
              {formData.badge && (
                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                  {formData.badge === 'new'
                    ? '✨ Yeni'
                    : formData.badge === 'popular'
                      ? '🔥 Popüler'
                      : '⭐ Editörün Seçimi'}
                </span>
              )}
            </div>

            {/* Excerpt */}
            {formData.excerpt && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border-l-4 border-indigo-500">
                <p className="text-slate-600 italic">{formData.excerpt}</p>
              </div>
            )}

            {/* Content */}
            {formData.content && (
              <div
                className="prose prose-slate max-w-none"
                dangerouslySetInnerHTML={{ __html: formData.content }}
              />
            )}

            {/* Empty state */}
            {!formData.title && !formData.content && (
              <div className="text-center py-16 text-slate-400">
                <FileText className="h-16 w-16 mx-auto mb-4" />
                <p>Önizlenecek içerik yok</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Templates Modal */}
      <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden">
          <DialogTitle className="sr-only">Blog Şablonları</DialogTitle>
          <DialogDescription className="sr-only">
            Hazır şablonlardan birini seçerek hızlı başlayın
          </DialogDescription>

          {/* Templates Header */}
          <div className="flex-shrink-0 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-emerald-200" />
                <div>
                  <h2 className="text-xl font-bold">Şablonlar</h2>
                  <p className="text-sm text-emerald-200">Hazır şablonlardan hızlı başlayın</p>
                </div>
              </div>
              <button
                onClick={() => setShowTemplates(false)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Templates List */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                {
                  title: 'Genel Blog Yazısı',
                  description: 'Standart blog formatı, her konu için uygun',
                  icon: '📝',
                  data: {
                    title: '',
                    content:
                      '<h2>Giriş</h2><p>Bu yazıda...</p><h2>Ana Bölüm</h2><p>Detaylar...</p><h2>Sonuç</h2><p>Özetle...</p>',
                  },
                },
                {
                  title: 'Nasıl Yapılır Rehberi',
                  description: 'Adım adım talimat formatı',
                  icon: '🔧',
                  data: {
                    title: '',
                    content:
                      '<h2>📋 Gerekli Malzemeler</h2><ul><li>Madde 1</li><li>Madde 2</li></ul><h2>📖 Adımlar</h2><ol><li>Adım 1</li><li>Adım 2</li></ol><h2>💡 İpuçları</h2><p>Önemli notlar...</p>',
                  },
                },
                {
                  title: 'Karşılaştırma Yazısı',
                  description: 'İki veya daha fazla seçeneği karşılaştırma',
                  icon: '⚖️',
                  data: {
                    title: '',
                    content:
                      '<h2>Karşılaştırılan Seçenekler</h2><table><thead><tr><th>Özellik</th><th>Seçenek A</th><th>Seçenek B</th></tr></thead><tbody><tr><td>Fiyat</td><td>₺₺₺</td><td>₺₺</td></tr><tr><td>Kalite</td><td>⭐⭐⭐⭐⭐</td><td>⭐⭐⭐⭐</td></tr></tbody></table><h2>Sonuç</h2><p>Değerlendirme...</p>',
                  },
                },
                {
                  title: 'Haber/Duyuru',
                  description: 'Kısa ve öz duyuru formatı',
                  icon: '📢',
                  data: {
                    title: '',
                    content:
                      '<p><strong>Tarih:</strong> [Tarih]</p><h2>📢 Duyuru</h2><p>Duyuru içeriği...</p><h2>Detaylar</h2><p>Ek bilgiler...</p>',
                  },
                },
              ].map((template, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onFormDataChange({ ...formData, ...template.data });
                    setShowTemplates(false);
                  }}
                  className="p-4 border border-slate-200 rounded-xl hover:border-emerald-300 hover:bg-emerald-50 transition-all text-left group"
                >
                  <div className="text-3xl mb-2">{template.icon}</div>
                  <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700">
                    {template.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{template.description}</p>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
