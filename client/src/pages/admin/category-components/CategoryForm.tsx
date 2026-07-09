import { motion } from 'framer-motion';
import {
  DollarSign,
  CreditCard,
  Wallet,
  PiggyBank,
  Coins,
  Currency,
  Receipt,
  Calculator,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  FileText,
  Percent,
  Calendar,
  Clock,
  Target,
  Shield,
  Briefcase,
  Home,
  Globe,
  Plus,
  Pencil,
  ChevronDown,
  X,
} from 'lucide-react';
import { slugify } from '@/lib/slugify';
import SEOAnalyzer from '@/components/SEOAnalyzer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import type { Category, InsertCategory } from '@shared/schema';

interface CategoryFormProps {
  open: boolean;
  editingCategory: Category | null;
  formData: Partial<InsertCategory>;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onFormDataChange: (data: Partial<InsertCategory>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

export function CategoryForm({
  open,
  editingCategory,
  formData,
  isPending,
  onOpenChange,
  onFormDataChange,
  onSubmit,
  onReset,
}: CategoryFormProps) {
  const iconOptions = [
    { name: 'DollarSign', icon: DollarSign, color: 'green' },
    { name: 'CreditCard', icon: CreditCard, color: 'blue' },
    { name: 'Wallet', icon: Wallet, color: 'amber' },
    { name: 'PiggyBank', icon: PiggyBank, color: 'pink' },
    { name: 'Coins', icon: Coins, color: 'yellow' },
    { name: 'Currency', icon: Currency, color: 'emerald' },
    { name: 'Receipt', icon: Receipt, color: 'orange' },
    { name: 'Calculator', icon: Calculator, color: 'indigo' },
    { name: 'BarChart3', icon: BarChart3, color: 'violet' },
    { name: 'PieChart', icon: PieChart, color: 'purple' },
    { name: 'TrendingUp', icon: TrendingUp, color: 'emerald' },
    { name: 'TrendingDown', icon: TrendingDown, color: 'rose' },
    { name: 'FileText', icon: FileText, color: 'slate' },
    { name: 'Percent', icon: Percent, color: 'amber' },
    { name: 'Calendar', icon: Calendar, color: 'blue' },
    { name: 'Clock', icon: Clock, color: 'orange' },
    { name: 'Target', icon: Target, color: 'red' },
    { name: 'Shield', icon: Shield, color: 'slate' },
    { name: 'Briefcase', icon: Briefcase, color: 'indigo' },
    { name: 'Home', icon: Home, color: 'green' },
    { name: 'Globe', icon: Globe, color: 'cyan' },
  ];

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      onReset();
    }
    onOpenChange(newOpen);
  };

  const handleTitleChange = (name: string) => {
    // Auto-generate SEO title from name (max 60 chars)
    const autoMetaTitle =
      name.trim().length > 0 ? (name.length <= 60 ? name : name.substring(0, 60).trim()) : '';

    // Auto-generate keywords from name
    const autoKeywords =
      name.trim().length > 0
        ? name
            .split(/\s+/)
            .filter((w) => w.length > 2)
            .join(', ')
        : '';

    console.log('[CategoryForm] handleTitleChange - name:', name, 'autoMetaTitle:', autoMetaTitle);

    onFormDataChange({
      ...formData,
      name,
      slug: slugify(name),
      // Auto-fill SEO title from name
      metaTitle: autoMetaTitle,
      // Auto-fill keywords from name
      keywords:
        formData.keywords && formData.keywords.length > 0 ? formData.keywords : autoKeywords,
    });
  };

  const handleDescriptionChange = (description: string) => {
    // Auto-generate SEO description from description (max 160 chars)
    const autoMetaDesc =
      description.trim().length > 0
        ? description.length <= 160
          ? description
          : description.substring(0, 160).trim()
        : '';

    // Append description-based keywords
    const descKeywords =
      description.trim().length > 0
        ? description
            .split(/\s+/)
            .filter((w) => w.length > 3)
            .join(', ')
        : '';

    console.log(
      '[CategoryForm] handleDescriptionChange - description:',
      description,
      'autoMetaDesc:',
      autoMetaDesc,
    );

    onFormDataChange({
      ...formData,
      description,
      // Auto-fill SEO description from description
      metaDescription: autoMetaDesc,
      // Auto-fill keywords from name and description
      keywords:
        formData.keywords && formData.keywords.length > 0
          ? formData.keywords
          : formData.name
            ? `${formData.name
                .split(/\s+/)
                .filter((w) => w.length > 2)
                .join(', ')}, ${descKeywords}`
            : descKeywords,
    });
  };

  const getSelectedIcon = () => {
    return iconOptions.find((i) => i.name === formData.icon);
  };

  const SelectedIconComponent = getSelectedIcon()?.icon || DollarSign;
  const selectedIconColor = getSelectedIcon()?.color || 'slate';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-lg border-0 shadow-2xl bg-white [&>button]:hidden"
        aria-labelledby="category-dialog-title"
      >
        <DialogTitle id="category-dialog-title" className="sr-only">
          {editingCategory ? 'Kategori Düzenle' : 'Yeni Kategori'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {editingCategory
            ? 'Mevcut kategoriyi düzenleyin'
            : 'Yeni bir hesaplama kategorisi oluşturun'}
        </DialogDescription>
        {/* Fixed Gradient Header */}
        <div className="relative flex-shrink-0 bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-900 p-6 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-br from-emerald-500/30 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-gradient-to-tr from-teal-500/20 to-transparent rounded-full blur-3xl"></div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="p-3 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20"
              >
                {editingCategory ? (
                  <Pencil className="h-7 w-7 text-white" />
                ) : (
                  <Plus className="h-7 w-7 text-white" />
                )}
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-teal-200 to-cyan-200 bg-clip-text text-transparent">
                  {editingCategory ? 'Kategori Düzenle' : 'Kategori Ekle'}
                </h2>
                <p className="text-emerald-200/80 text-sm">
                  {editingCategory
                    ? 'Kategori bilgilerini güncelleyin'
                    : 'Yeni hesaplama kategorisi oluşturun'}
                </p>
              </div>
            </div>

            {/* Custom X Button */}
            <button
              onClick={onReset}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 group"
              aria-label="Kapat"
            >
              <X className="h-5 w-5 text-white/80 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form id="category-form" onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-700 font-medium">
                Kategori Adı *
              </Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => handleTitleChange(e.target.value)}
                required
                data-testid="input-name"
                placeholder="örn: Kredi Hesaplama"
                className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug" className="text-slate-700 font-medium">
                Slug *
              </Label>
              <Input
                id="slug"
                value={formData.slug || ''}
                onChange={(e) => onFormDataChange({ ...formData, slug: e.target.value })}
                required
                data-testid="input-slug"
                placeholder="kredi-hesaplama"
                className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-slate-700 font-medium">
                Açıklama
              </Label>
              <Textarea
                id="description"
                rows={3}
                value={formData.description || ''}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                data-testid="input-description"
                placeholder="Bu kategori hakkında kısa bir açıklama..."
                className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 resize-none rounded-lg"
              />
            </div>

            {/* İkon Seç Dropdown */}
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">İkon Seçin</Label>
              <Select
                value={formData.icon || undefined}
                onValueChange={(value) => onFormDataChange({ ...formData, icon: value })}
              >
                <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg">
                  <div className="flex items-center gap-3">
                    {formData.icon ? (
                      <>
                        <SelectedIconComponent
                          className={`h-5 w-5 text-${selectedIconColor}-500`}
                        />
                        <span>{formData.icon}</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                        <span className="text-slate-400">İkon seçin...</span>
                      </>
                    )}
                  </div>
                </SelectTrigger>
                <SelectContent className="max-h-64 overflow-y-auto rounded-lg">
                  <div className="grid grid-cols-2 gap-1 p-2">
                    {iconOptions.map(({ name, icon: Icon, color }) => (
                      <SelectItem key={name} value={name} className="cursor-pointer rounded-md">
                        <div className="flex items-center gap-2 py-1">
                          <Icon className={`h-4 w-4 text-${color}-500`} />
                          <span>{name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
              {formData.icon && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <span className="text-amber-500">●</span> Seçili ikon:{' '}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded">{formData.icon}</code>
                </p>
              )}
            </div>

            {/* Sıra Numarası */}
            <div className="space-y-2">
              <Label htmlFor="order" className="text-slate-700 font-medium">
                Sıra Numarası
              </Label>
              <Input
                id="order"
                type="number"
                value={formData.order ?? 0}
                onChange={(e) =>
                  onFormDataChange({ ...formData, order: parseInt(e.target.value) || 0 })
                }
                data-testid="input-order"
                min="0"
                className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 w-32 rounded-lg"
              />
              <p className="text-xs text-slate-400">
                Kategorilerin listelenme sırasını belirler (küçük sayı önce görünür)
              </p>
            </div>

            {/* SEO Bölümü */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-slate-700">SEO Ayarları</h4>
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  İsteğe bağlı
                </span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaTitle">SEO Başlık</Label>
                <Input
                  id="metaTitle"
                  value={formData.metaTitle || ''}
                  onChange={(e) => onFormDataChange({ ...formData, metaTitle: e.target.value })}
                  placeholder="Arama motorlarında görünecek başlık"
                  className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
                />
                <p className="text-xs text-slate-400">Boş bırakılırsa kategori adı kullanılır</p>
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
                  placeholder="Arama motorlarında görünecek açıklama (max 160 karakter)"
                  className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 resize-none rounded-lg"
                />
                <p className="text-xs text-slate-400">
                  Boş bırakılırsa kategori açıklaması kullanılır
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="keywords">SEO Anahtar Kelimeler</Label>
                <Input
                  id="keywords"
                  value={formData.keywords || ''}
                  onChange={(e) => onFormDataChange({ ...formData, keywords: e.target.value })}
                  placeholder="kredi, hesaplama, finans (virgülle ayırın)"
                  className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg"
                />
              </div>
              <SEOAnalyzer
                data={{
                  title: formData.metaTitle || formData.name || '',
                  description:
                    formData.metaDescription || formData.description || '',
                  content: formData.description || formData.name || '',
                  keywords: formData.keywords || '',
                }}
              />
            </div>
          </form>
        </div>

        {/* Fixed Footer Buttons */}
        <div className="flex-shrink-0 p-6 bg-white">
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              className="flex-1 rounded-lg border-teal-200 hover:bg-teal-50 hover:border-teal-300"
            >
              İptal
            </Button>
            <Button
              type="submit"
              form="category-form"
              onClick={onSubmit}
              disabled={isPending}
              data-testid="button-submit"
              className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-lg"
            >
              {editingCategory ? 'Güncelle' : 'Oluştur'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
