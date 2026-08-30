import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Code,
  FileCode,
  Plus,
  Pencil,
  X,
  Sparkles,
  Terminal,
  Loader2,
  Upload,
} from 'lucide-react';
import { slugify } from '@/lib/slugify';
import { CalculationResultEditor } from '@/components/CalculationResultEditor';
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
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { Calculation, InsertCalculation, Category } from '@shared/schema';

interface CalcFormProps {
  dialogOpen: boolean;
  editingCalculation: Calculation | null;
  categories: Category[] | undefined;
  formData: InsertCalculation;
  useGutenberg: boolean;
  blocks: { id: string; type: string; content: string; order: number }[];
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onFormDataChange: (data: InsertCalculation) => void;
  onUseGutenbergChange: (value: boolean) => void;
  onBlocksChange: (blocks: { id: string; type: string; content: string; order: number }[]) => void;
  onResetForm: () => void;
  onSubmit: (e: React.FormEvent) => void;
  // Related articles props
  relatedArticles: Array<{
    id: string;
    blogPostId: string;
    title: string;
    slug: string;
  }>;
  availableBlogPosts: Array<{
    id: string;
    title: string;
    slug: string;
  }>;
  onRelatedArticlesChange: (articles: string[]) => void;
}

// Helper: HTML taglerini temizle
const stripHtmlTags = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

// Helper: Metinden anahtar kelimeleri çıkar
const extractKeywords = (text: string): string => {
  const cleanText = stripHtmlTags(text).toLowerCase();
  // Stop words (Türkçe ve İngilizce)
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
    .filter((word) => word.length >= 3 && !stopWords.has(word));

  // En sık geçen kelimeleri bul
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

const truncateText = (text: string, maxLength: number): string => {
  const cleanText = stripHtmlTags(text).replace(/\s+/g, ' ').trim();
  if (cleanText.length <= maxLength) return cleanText;
  return cleanText.substring(0, maxLength).trim();
};

const buildSeoDescriptionFallback = (title: string): string => {
  const cleanTitle = truncateText(title, 120);
  if (!cleanTitle) return '';
  return `${cleanTitle} için ücretsiz ve hızlı hesaplama aracı. FinansalCalcPro ile güvenilir sonuçlar alın.`;
};

const buildKeywordFallback = (title: string, content: string): string => {
  const extracted = extractKeywords(`${title} ${content}`);
  if (extracted) return extracted;

  const cleanTitle = stripHtmlTags(title).replace(/\s+/g, ' ').trim();
  if (!cleanTitle) return '';

  return Array.from(new Set([cleanTitle, `${cleanTitle} hesaplama`, 'hesaplama aracı', 'finans']))
    .slice(0, 8)
    .join(', ');
};

// Helper: İçerikten SEO alanlarını otomatik oluştur
const generateSeoFromContent = (
  content: string,
  title: string,
  existingMetaDescription?: string,
  existingKeywords?: string,
): { metaTitle: string; metaDescription: string; keywords: string } => {
  const cleanContent = stripHtmlTags(content);
  const metaTitle = truncateText(title || cleanContent, 60);
  const generatedDescription = generateExcerpt(content, 155) || buildSeoDescriptionFallback(title);
  const metaDescription = existingMetaDescription || generatedDescription;
  const keywords = existingKeywords || buildKeywordFallback(title, content);
  return { metaTitle, metaDescription, keywords };
};

export function CalcForm({
  dialogOpen,
  editingCalculation,
  categories,
  formData,
  useGutenberg: _useGutenberg,
  blocks: _blocks,
  isPending,
  onOpenChange,
  onFormDataChange,
  onUseGutenbergChange: _onUseGutenbergChange,
  onBlocksChange: _onBlocksChange,
  onResetForm,
  onSubmit,
  relatedArticles,
  availableBlogPosts,
  onRelatedArticlesChange,
}: CalcFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Geçersiz dosya türü. Sadece JPEG, PNG, GIF ve WebP yükleyebilirsiniz.');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setUploadError('Dosya boyutu çok büyük. Maksimum 3MB yükleyebilirsiniz.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          file: base64,
          filename: file.name,
          mimeType: file.type,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Yükleme başarısız');
      }

      const data = await response.json();
      onFormDataChange({ ...formData, mainImage: data.url });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Yükleme başarısız');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e);
  };

  // Açıklama değiştiğinde özet ve SEO alanlarını otomatik güncelle
  const handleExplanationChange = useCallback(
    (value: string) => {
      // Eğer kullanıcı özeti manuel olarak değiştirmişse, otomatik güncelleme
      const currentDescription = formData.description || '';

      // Yeni SEO değerlerini hesapla
      const seoData = generateSeoFromContent(
        value,
        formData.title,
        formData.metaDescription ?? undefined,
        formData.keywords ?? undefined,
      );

      onFormDataChange({
        ...formData,
        explanation: value,
        // Özeti otomatik güncelle (kullanıcı manuel değiştirmemişse)
        description:
          formData.description === currentDescription || !formData.description
            ? generateExcerpt(value, 200)
            : formData.description,
        // SEO alanlarını otomatik güncelle
        metaTitle: seoData.metaTitle,
        metaDescription: seoData.metaDescription,
        keywords: seoData.keywords,
      });
    },
    [formData, onFormDataChange],
  );

  // Başlık değiştiğinde SEO başlığını ve diğer SEO alanlarını güncelle
  const handleTitleChange = (title: string) => {
    const seoData = generateSeoFromContent(
      formData.explanation || '',
      title,
      formData.metaDescription ?? undefined,
      formData.keywords ?? undefined,
    );

    onFormDataChange({
      ...formData,
      title,
      slug: slugify(title),
      metaTitle: seoData.metaTitle,
      metaDescription: seoData.metaDescription,
      keywords: seoData.keywords,
    });
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden"
        aria-labelledby="calc-dialog-title"
      >
        <DialogTitle id="calc-dialog-title" className="sr-only">
          {editingCalculation ? 'Hesaplama Düzenle' : 'Yeni Hesaplama'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {editingCalculation
            ? 'Mevcut hesaplamayı düzenleyin'
            : 'Yeni bir hesaplama aracı oluşturun'}
        </DialogDescription>
        {/* Fixed Gradient Header - Violet/Purple theme for Calculations section */}
        <div className="relative flex-shrink-0 bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-6 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-br from-violet-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="p-3 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20"
              >
                {editingCalculation ? (
                  <Pencil className="h-7 w-7 text-white" />
                ) : (
                  <Plus className="h-7 w-7 text-white" />
                )}
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                  {editingCalculation ? 'Hesaplama Düzenle' : 'Yeni Hesaplama'}
                </h2>
                <p className="text-violet-200/80 text-sm">Hesaplama bilgilerini girin</p>
              </div>
            </div>

            {/* Custom X Button */}
            <button
              onClick={onResetForm}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 group"
              aria-label="Kapat"
            >
              <X className="h-5 w-5 text-white/80 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form id="calculation-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Başlık *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                  data-testid="input-title"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryId">Kategori *</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => onFormDataChange({ ...formData, categoryId: value })}
                >
                  <SelectTrigger
                    data-testid="select-category"
                    className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                  >
                    <SelectValue placeholder="Kategori seçin" />
                  </SelectTrigger>
                  <SelectContent className="rounded-lg">
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => onFormDataChange({ ...formData, slug: e.target.value })}
                required
                data-testid="input-slug"
                className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
              />
            </div>

            {/* Özet ve Açıklama Alanları */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="excerpt" className="flex items-center gap-2">
                  Özet
                  <span className="text-xs text-violet-600 font-normal bg-violet-50 px-2 py-0.5 rounded">
                    <Sparkles className="h-3 w-3 inline mr-1" />
                    Otomatik oluşturulur
                  </span>
                </Label>
                <Textarea
                  id="excerpt"
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => onFormDataChange({ ...formData, description: e.target.value })}
                  placeholder="Açıklama bölümüne yazdığınız içerikten otomatik olarak oluşturulur"
                  data-testid="input-description"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 resize-none rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="explanation" className="flex items-center gap-2">
                  Açıklama
                  <span className="text-xs text-slate-500 font-normal">(Rich Text Editor)</span>
                </Label>
                <CalculationResultEditor
                  content={formData.explanation || ''}
                  onChange={handleExplanationChange}
                />
              </div>
            </div>

            {/* Calculation Type Selector */}
            <div className="space-y-2">
              <Label>Hesaplama Türü *</Label>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.calculationType === 'standard'
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => onFormDataChange({ ...formData, calculationType: 'standard' })}
                >
                  <div className="flex items-center gap-3">
                    <Calculator
                      className={`h-6 w-6 ${formData.calculationType === 'standard' ? 'text-violet-500' : 'text-slate-400'}`}
                    />
                    <div>
                      <p className="font-semibold">Standart</p>
                      <p className="text-xs text-slate-500">JSON tabanlı formül ile hesaplama</p>
                    </div>
                  </div>
                </div>
                <div
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.calculationType === 'custom_html'
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => onFormDataChange({ ...formData, calculationType: 'custom_html' })}
                >
                  <div className="flex items-center gap-3">
                    <Code
                      className={`h-6 w-6 ${formData.calculationType === 'custom_html' ? 'text-violet-500' : 'text-slate-400'}`}
                    />
                    <div>
                      <p className="font-semibold">Özel HTML</p>
                      <p className="text-xs text-slate-500">
                        Kendi HTML/CSS/JS kodunuz ile hesaplama
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.calculationType === 'python'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => onFormDataChange({ ...formData, calculationType: 'python' })}
                >
                  <div className="flex items-center gap-3">
                    <Terminal
                      className={`h-6 w-6 ${formData.calculationType === 'python' ? 'text-emerald-500' : 'text-slate-400'}`}
                    />
                    <div>
                      <p className="font-semibold">Python Kodu</p>
                      <p className="text-xs text-slate-500">Python script ile hesaplama</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Standard Calculation Fields */}
            {formData.calculationType === 'standard' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fields">Alanlar (JSON) *</Label>
                  <Textarea
                    id="fields"
                    rows={4}
                    value={formData.fields || '[]'}
                    onChange={(e) => onFormDataChange({ ...formData, fields: e.target.value })}
                    placeholder='[{"name":"tutar","label":"Tutar","type":"number"}]'
                    required={formData.calculationType === 'standard'}
                    data-testid="input-fields"
                    className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 font-mono text-sm rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="formula">Formül (JSON) *</Label>
                  <Textarea
                    id="formula"
                    rows={4}
                    value={formData.formula || '{}'}
                    onChange={(e) => onFormDataChange({ ...formData, formula: e.target.value })}
                    placeholder='{"sonuc":"{tutar} * 1.20"}'
                    required={formData.calculationType === 'standard'}
                    data-testid="input-formula"
                    className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 font-mono text-sm rounded-lg"
                  />
                </div>
              </>
            )}

            {/* Custom HTML Fields */}
            {formData.calculationType === 'custom_html' && (
              <div className="space-y-2">
                <Label htmlFor="customHtml">
                  Özel HTML Kodu *
                  <span className="ml-2 text-xs text-slate-500 font-normal">
                    (<Code className="h-3 w-3 inline" /> Tüm CSS ve JS dahil, harici bağımlılık yok)
                  </span>
                </Label>
                <div className="relative">
                  <Textarea
                    id="customHtml"
                    rows={10}
                    value={formData.customHtml || ''}
                    onChange={(e) => onFormDataChange({ ...formData, customHtml: e.target.value })}
                    placeholder={`<!DOCTYPE html>
<html>
<head>
  <style>
    .calculator { padding: 20px; }
    .result { color: green; }
  </style>
</head>
<body>
  <div class="calculator">
    <input type="number" id="tutar" placeholder="Tutar">
    <button onclick="hesapla()">Hesapla</button>
    <div class="result" id="sonuc"></div>
  </div>
  <script>
    function hesapla() {
      const tutar = document.getElementById('tutar').value;
      document.getElementById('sonuc').innerText = tutar * 1.20;
    }
  </script>
</body>
</html>`}
                    required={formData.calculationType === 'custom_html'}
                    data-testid="input-custom-html"
                    className="font-mono text-sm bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <FileCode className="h-4 w-4" />
                  <span>
                    HTML içinde tüm stil ve script kodlarınızı inline olarak ekleyin. Mobil uyum
                    için genişliklerde mümkünse <code>width: 100%</code>, <code>max-width</code> ve
                    grid/flex responsive kurallarını kullanın; sistem ayrıca taşan tablo ve sabit
                    genişlikleri otomatik sarmalar.
                  </span>
                </div>
              </div>
            )}

            {/* Python Code Fields */}
            {formData.calculationType === 'python' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pythonInputs">
                    Girdi Alanları (JSON)
                    <span className="ml-2 text-xs text-slate-500 font-normal">
                      (Kullanıcının gireceği değerler)
                    </span>
                  </Label>
                  <Textarea
                    id="pythonInputs"
                    rows={4}
                    value={formData.fields || '[]'}
                    onChange={(e) => onFormDataChange({ ...formData, fields: e.target.value })}
                    placeholder='[{"name":"tutar","label":"Tutar","type":"number"},{"name":"oran","label":"Faiz Oranı","type":"number"}]'
                    className="font-mono text-sm bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
                  />
                  <p className="text-xs text-slate-500">
                    Kullanıcı arayüzünde görünecek input alanlarını tanımlayın
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pythonCode">
                    Python Kodu *
                    <span className="ml-2 text-xs text-slate-500 font-normal">
                      (<Terminal className="h-3 w-3 inline" /> Hesaplama mantığı)
                    </span>
                  </Label>
                  <div className="relative">
                    <Textarea
                      id="pythonCode"
                      rows={12}
                      value={formData.pythonCode || ''}
                      onChange={(e) =>
                        onFormDataChange({ ...formData, pythonCode: e.target.value })
                      }
                      placeholder={`# Python kodunuzu buraya yazın
# Girdi alanlarına inputs['alan_adi'] ile erişebilirsiniz
# Sonucu result değişkenine atayın

tutar = float(inputs['tutar'])
oran = float(inputs['oran'])

hesaplanan = tutar * (oran / 100)
toplam = tutar + hesaplanan

result = {
    'hesaplanan': hesaplanan,
    'toplam': toplam
}`}
                      className="font-mono text-sm bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Terminal className="h-4 w-4 text-emerald-500" />
                    <span>
                      Python 3 kullanın. Girdilere inputs dict'i ile erişin, sonucu result dict'ine
                      atayın
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pythonOutputTemplate">
                    Çıktı Şablonu (HTML)
                    <span className="ml-2 text-xs text-slate-500 font-normal">
                      (Sonucun nasıl görüneceği)
                    </span>
                  </Label>
                  <Textarea
                    id="pythonOutputTemplate"
                    rows={4}
                    value={formData.outputTemplate || ''}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, outputTemplate: e.target.value })
                    }
                    placeholder={`<div class="result">
  <p>Hesaplanan: {hesaplanan} ₺</p>
  <p>Toplam: {toplam} ₺</p>
</div>`}
                    className="font-mono text-sm bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
                  />
                  <p className="text-xs text-slate-500">
                    Python result dict'indeki değerleri HTML'de kullanın
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="showJournalEntry"
                  checked={formData.showJournalEntry ?? false}
                  onCheckedChange={(checked) =>
                    onFormDataChange({ ...formData, showJournalEntry: checked })
                  }
                  data-testid="switch-journal"
                />
                <Label htmlFor="showJournalEntry">Yevmiye Göster</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="featured"
                  checked={formData.featured ?? false}
                  onCheckedChange={(checked) =>
                    onFormDataChange({ ...formData, featured: checked })
                  }
                  data-testid="switch-featured"
                />
                <Label htmlFor="featured">Öne Çıkan</Label>
              </div>
            </div>

            {/* Badge Selection */}
            <div className="space-y-3 p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border border-violet-100">
              <Label className="text-sm font-semibold text-violet-800">
                🏷️ Rozet (Badge) Seçimi
              </Label>
              <p className="text-xs text-violet-600 mb-3">
                Rozetler, hesaplamaların ana sayfada hangi bölümlerde gösterileceğini belirler
              </p>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">Ana Sayfa Bölümleri:</div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onFormDataChange({ ...formData, badge: null })}
                    className={`rounded-lg transition-all ${
                      formData.badge === null || formData.badge === undefined
                        ? 'bg-slate-800 text-white hover:bg-slate-900 shadow-md'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Rozet Yok
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onFormDataChange({ ...formData, badge: 'new' })}
                    className={`rounded-lg transition-all ${
                      formData.badge === 'new'
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-500/20'
                        : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    <span className="mr-1">✨</span> Yeni
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onFormDataChange({ ...formData, badge: 'popular' })}
                    className={`rounded-lg transition-all ${
                      formData.badge === 'popular'
                        ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-md shadow-orange-500/20'
                        : 'bg-white text-orange-700 border border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <span className="mr-1">🔥</span> Popüler Hesaplamalar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onFormDataChange({ ...formData, badge: 'editor_pick' })}
                    className={`rounded-lg transition-all ${
                      formData.badge === 'editor_pick'
                        ? 'bg-amber-600 text-white hover:bg-amber-700 shadow-md shadow-amber-500/20'
                        : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <span className="mr-1">⭐</span> Editörün Seçtikleri
                  </Button>
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  <strong>🔥 Popüler:</strong> Kullanıcıların en çok kullandığı hesaplamalar
                  (otomatik sıralanır)
                  <br />
                  <strong>⭐ Editörün Seçtikleri:</strong> Editör tarafından özel olarak seçilen
                  hesaplamalar
                </div>
              </div>
            </div>

            {/* İlgili Blog Yazıları */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-slate-700">İlgili Blog Yazıları</h4>
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Kategoriye göre filtrelenir
                </span>
              </div>

              {formData.categoryId ? (
                availableBlogPosts.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-500 mb-2">
                      Bu hesaplama ile ilgili blog yazılarını seçin:
                    </p>
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-2 space-y-1">
                      {availableBlogPosts.map((post) => (
                        <label
                          key={post.id}
                          className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={relatedArticles.some((a) => a.blogPostId === post.id)}
                            onChange={(e) => {
                              const isChecked = e.target.checked;
                              const currentIds = relatedArticles.map((a) => a.blogPostId);
                              if (isChecked) {
                                onRelatedArticlesChange([...currentIds, post.id]);
                              } else {
                                onRelatedArticlesChange(currentIds.filter((id) => id !== post.id));
                              }
                            }}
                            className="w-4 h-4 text-violet-600 rounded border-slate-300 focus:ring-violet-500"
                          />
                          <span className="text-sm text-slate-700">{post.title}</span>
                        </label>
                      ))}
                    </div>
                    {relatedArticles.length > 0 && (
                      <p className="text-xs text-green-600 mt-2">
                        ✓ {relatedArticles.length} yazı seçildi
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg">
                    Bu kategoride yayınlanmış blog yazısı bulunmuyor.
                  </div>
                )
              ) : (
                <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                  Lütfen önce bir kategori seçin.
                </div>
              )}
            </div>

            {/* Görsel - Blog Deseni */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <Label htmlFor="mainImage">Öne Çıkan Görsel</Label>
              <div className="flex gap-3">
                <Input
                  id="mainImage"
                  value={formData.mainImage || ''}
                  onChange={(e) => onFormDataChange({ ...formData, mainImage: e.target.value })}
                  placeholder="URL girin veya dosya yükleyin"
                  data-testid="input-image"
                  className="flex-1 bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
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
                  className="rounded-lg border-violet-200 hover:bg-violet-50"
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
              {formData.mainImage && (
                <div className="relative inline-block">
                  <img
                    src={formData.mainImage}
                    alt="Öne çıkan görsel"
                    className="h-32 w-auto object-cover rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => onFormDataChange({ ...formData, mainImage: '' })}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500">
                Bu görsel ana sayfadaki hesaplama kartlarında şeffaf arka plan olarak kullanılır.
              </p>
            </div>

            {/* SEO Ayarları - Otomatik Oluşturulan */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">SEO Ayarları</h4>
                <span className="text-xs text-violet-600 bg-violet-50 px-2 py-1 rounded flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Açıklamadan otomatik oluşturulur
                </span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaTitle">SEO Başlık</Label>
                <Input
                  id="metaTitle"
                  value={formData.metaTitle || ''}
                  onChange={(e) => onFormDataChange({ ...formData, metaTitle: e.target.value })}
                  placeholder="Arama motorlarında görünecek başlık"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaDescription">SEO Açıklama</Label>
                <Textarea
                  id="metaDescription"
                  rows={2}
                  value={formData.metaDescription || ''}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, metaDescription: e.target.value })
                  }
                  placeholder="Arama motorlarında görünecek açıklama"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 resize-none rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keywords">SEO Anahtar Kelimeler</Label>
                <Input
                  id="keywords"
                  value={formData.keywords || ''}
                  onChange={(e) => onFormDataChange({ ...formData, keywords: e.target.value })}
                  placeholder="KDV, hesaplama, finans (virgülle ayırın)"
                  className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                />
              </div>
            </div>

            {/* FAQ Editor — FAQPage structured data için */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <Label>Sık Sorulan Sorular (FAQ)</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={(formData.faq?.length || 0) >= 10}
                  onClick={() =>
                    onFormDataChange({
                      ...formData,
                      faq: [...(formData.faq || []), { question: '', answer: '' }],
                    })
                  }
                  className="rounded-lg"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Soru Ekle
                </Button>
              </div>
              <p className="text-xs text-slate-500">
                Bu sorular hesaplama sayfasında görünür ve Google FAQPage yapılandırılmış verisi
                olarak yayınlanır (en fazla 10 soru).
              </p>
              {(formData.faq || []).length === 0 && (
                <p className="text-sm text-slate-400 italic">
                  Henüz FAQ eklenmedi. Boş bırakılırsa otomatik varsayılan sorular kullanılır.
                </p>
              )}
              {(formData.faq || []).map((item, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Soru {idx + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onFormDataChange({
                          ...formData,
                          faq: (formData.faq || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="h-7 px-2 text-slate-400 hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <Input
                    value={item.question}
                    onChange={(e) =>
                      onFormDataChange({
                        ...formData,
                        faq: (formData.faq || []).map((f, i) =>
                          i === idx ? { ...f, question: e.target.value } : f,
                        ),
                      })
                    }
                    placeholder="Soru (örn. KDV oranı kaçtır?)"
                    className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 rounded-lg"
                  />
                  <Textarea
                    rows={2}
                    value={item.answer}
                    onChange={(e) =>
                      onFormDataChange({
                        ...formData,
                        faq: (formData.faq || []).map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f,
                        ),
                      })
                    }
                    placeholder="Cevap"
                    className="bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 resize-none rounded-lg"
                  />
                </div>
              ))}
            </div>
          </form>
        </div>

        {/* Fixed Footer Buttons */}
        <div className="flex-shrink-0 border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              {editingCalculation
                ? `Düzenleniyor: ${editingCalculation.title}`
                : 'Yeni hesaplama aracı'}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={onResetForm}
                disabled={isPending}
                className="rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4 mr-1.5" />
                İptal
              </Button>
              <Button
                type="submit"
                form="calculation-form"
                disabled={isPending}
                data-testid="button-submit"
                className="rounded-lg text-white bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:via-purple-700 hover:to-indigo-700 shadow-lg shadow-violet-500/20 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    {editingCalculation ? 'Güncelle' : 'Oluştur'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
