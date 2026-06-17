import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  CalendarDays,
  Plus,
  Calculator,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { BlogForm } from './blog/BlogForm';
import { CalcForm } from './calculation-components/CalcForm';
import type { Category, Calculation } from '@shared/schema';

interface ScheduledPost {
  id: string;
  title: string;
  slug: string;
  scheduled_at: string;
  published: boolean;
  created_at: string;
  author: string;
}

export default function ContentSchedulePage() {
  const { toast } = useToast();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Form states
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [showCalcForm, setShowCalcForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState<any>(null);
  const [editingCalc, setEditingCalc] = useState<Calculation | null>(null);
  const [blogFormData, setBlogFormData] = useState<any>({});
  const [calcFormData, setCalcFormData] = useState<any>({});
  const [useGutenberg, setUseGutenberg] = useState(false);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [calcImages, setCalcImages] = useState<any[]>([]);
  const [calcMainImage, setCalcMainImage] = useState<string | null>(null);
  const [calcRelatedArticles, setCalcRelatedArticles] = useState<
    Array<{
      id: string;
      blogPostId: string;
      title: string;
      slug: string;
    }>
  >([]);
  const [calcAvailableBlogPosts] = useState<
    Array<{
      id: string;
      title: string;
      slug: string;
    }>
  >([]);

  const { data: scheduledPosts, isLoading } = useQuery<ScheduledPost[]>({
    queryKey: ['/api/admin/scheduled-posts'],
    staleTime: 1000 * 60,
  });

  const { data: allBlogs } = useQuery<any[]>({
    queryKey: ['/api/blog'],
    staleTime: 1000 * 60 * 5,
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 1000 * 60 * 5,
  });

  // Blog mutations
  const createBlogMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch('/api/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Blog oluşturulamadı');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/scheduled-posts'] });
      toast({ title: 'Blog oluşturuldu', description: 'Blog yazısı başarıyla eklendi.' });
      setShowBlogForm(false);
      setBlogFormData({});
      setEditingBlog(null);
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Blog oluşturulamadı.', variant: 'destructive' });
    },
  });

  // Calculation mutations
  const createCalcMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch('/api/calculations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Hesaplama oluşturulamadı');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({ title: 'Hesaplama oluşturuldu', description: 'Hesaplama başarıyla eklendi.' });
      setShowCalcForm(false);
      setCalcFormData({});
      setEditingCalc(null);
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Hesaplama oluşturulamadı.', variant: 'destructive' });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await fetch(`/api/blog/${postId}/schedule`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Planlama iptal edilemedi');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/scheduled-posts'] });
      toast({ title: 'Planlama iptal edildi', description: 'Yazı taslak olarak ayarlandı.' });
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Planlama iptal edilemedi.', variant: 'destructive' });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await fetch(`/api/blog/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: true, scheduledAt: null }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Yazı yayınlanamadı');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/scheduled-posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      toast({ title: 'Yazı yayınlandı', description: 'Yazı şimdi yayında.' });
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Yazı yayınlanamadı.', variant: 'destructive' });
    },
  });

  const monthNames = [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ];
  const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = (firstDay.getDay() + 6) % 7; // Monday = 0

    const days: (number | null)[] = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const days = getDaysInMonth(currentMonth);

  const getPostsForDay = (day: number) => {
    if (!scheduledPosts) return [];
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    return scheduledPosts.filter((post) => {
      const d = new Date(post.scheduled_at);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  const prevMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const today = new Date();
  const isToday = (day: number) =>
    today.getFullYear() === currentMonth.getFullYear() &&
    today.getMonth() === currentMonth.getMonth() &&
    today.getDate() === day;

  const upcomingPosts =
    scheduledPosts
      ?.filter((p) => new Date(p.scheduled_at) >= new Date())
      .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()) ||
    [];
  const pastPosts =
    scheduledPosts
      ?.filter((p) => new Date(p.scheduled_at) < new Date())
      .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()) ||
    [];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <CalendarDays className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">İçerik Planlama</h1>
            <p className="text-sm text-slate-500">
              Planlanmış yayınları takvim görünümünde yönetin
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => {
              setShowBlogForm(!showBlogForm);
              setShowCalcForm(false);
            }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-purple-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            {showBlogForm ? 'Blog Formu Kapat' : 'Blog Yazısı Ekle'}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setShowCalcForm(!showCalcForm);
              setShowBlogForm(false);
            }}
            className="border-violet-200 hover:bg-violet-50"
          >
            <Calculator className="mr-2 h-4 w-4" />
            {showCalcForm ? 'Hesaplama Formu Kapat' : 'Hesaplama Ekle'}
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl shadow-indigo-500/20 overflow-hidden">
            <div className="h-1.5 bg-white/20" />
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{scheduledPosts?.length || 0}</div>
                  <div className="text-xs text-indigo-100 mt-1">Planlanmış Yazı</div>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-xl shadow-emerald-500/20 overflow-hidden">
            <div className="h-1.5 bg-white/20" />
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{upcomingPosts.length}</div>
                  <div className="text-xs text-emerald-100 mt-1">Bekleyen</div>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Clock className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20 overflow-hidden">
            <div className="h-1.5 bg-white/20" />
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{pastPosts.length}</div>
                  <div className="text-xs text-amber-100 mt-1">Geçmiş</div>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 bg-gradient-to-br from-slate-500 to-slate-600 text-white shadow-xl shadow-slate-500/20 overflow-hidden">
            <div className="h-1.5 bg-white/20" />
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">
                    {allBlogs?.filter((b) => !b.published && !b.scheduledAt).length || 0}
                  </div>
                  <div className="text-xs text-slate-100 mt-1">Taslak</div>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FileText className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Inline Forms */}
      <AnimatePresence>
        {showBlogForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-indigo-500/5 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500" />
              <CardHeader className="pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Yeni Blog Yazısı Ekle</CardTitle>
                      <CardDescription>Blog yazısı oluşturun ve planlayın</CardDescription>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setShowBlogForm(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <BlogForm
                  open={showBlogForm}
                  editingBlog={editingBlog}
                  categories={categories}
                  formData={blogFormData}
                  isPending={createBlogMutation.isPending}
                  onOpenChange={() => setShowBlogForm(false)}
                  onFormDataChange={setBlogFormData}
                  onSubmit={async (data) => {
                    createBlogMutation.mutate(data);
                  }}
                  onReset={() => setBlogFormData({})}
                />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCalcForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-violet-500/5 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />
              <CardHeader className="pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                      <Calculator className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Yeni Hesaplama Ekle</CardTitle>
                      <CardDescription>Hesaplama aracı oluşturun</CardDescription>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setShowCalcForm(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <CalcForm
                  dialogOpen={showCalcForm}
                  editingCalculation={editingCalc}
                  categories={categories}
                  formData={calcFormData}
                  useGutenberg={useGutenberg}
                  blocks={blocks}
                  isPending={createCalcMutation.isPending}
                  onOpenChange={() => setShowCalcForm(false)}
                  onFormDataChange={setCalcFormData}
                  onUseGutenbergChange={setUseGutenberg}
                  onBlocksChange={setBlocks}
                  onResetForm={() => setCalcFormData({})}
                  onSubmit={(e) => {
                    e.preventDefault();
                    createCalcMutation.mutate(calcFormData);
                  }}
                  calculationId={null}
                  images={calcImages}
                  mainImage={calcMainImage}
                  onImagesChange={setCalcImages}
                  onMainImageChange={setCalcMainImage}
                  relatedArticles={calcRelatedArticles}
                  availableBlogPosts={calcAvailableBlogPosts}
                  onRelatedArticlesChange={(blogPostIds: string[]) => {
                    // Convert string array to the required format
                    const formattedArticles = blogPostIds.map((id) => ({
                      id: id,
                      blogPostId: id,
                      title: '',
                      slug: '',
                    }));
                    setCalcRelatedArticles(formattedArticles);
                  }}
                />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-cyan-500/5 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500" />
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={prevMonth} className="rounded-lg">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-lg">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </CardTitle>
              <Button variant="outline" size="sm" onClick={nextMonth} className="rounded-lg">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map((day) => (
                <div key={day} className="text-center text-xs font-semibold text-slate-500 py-2">
                  {day}
                </div>
              ))}
            </div>
            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, idx) => {
                if (day === null)
                  return (
                    <div key={`empty-${idx}`} className="min-h-[80px] bg-slate-50 rounded-lg" />
                  );
                const posts = getPostsForDay(day);
                return (
                  <div
                    key={day}
                    className={`min-h-[80px] p-1.5 rounded-lg border transition-colors ${
                      isToday(day)
                        ? 'bg-indigo-50 border-indigo-200'
                        : posts.length > 0
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-white border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`text-xs font-medium mb-1 ${isToday(day) ? 'text-indigo-600' : 'text-slate-600'}`}
                    >
                      {day}
                    </div>
                    {posts.map((post) => (
                      <div
                        key={post.id}
                        className="text-[10px] leading-tight p-1 rounded bg-indigo-100 text-indigo-700 mb-0.5 truncate cursor-pointer hover:bg-indigo-200 transition-colors"
                        title={post.title}
                      >
                        {post.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Upcoming Scheduled Posts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Yaklaşan Yayınlar</CardTitle>
                <CardDescription>Planlanmış ve yayınlanmayı bekleyen yazılar</CardDescription>
              </div>
              <Badge
                variant="secondary"
                className="ml-auto px-3 py-1 bg-emerald-100 text-emerald-700"
              >
                {upcomingPosts.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
              </div>
            ) : upcomingPosts.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {upcomingPosts.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{post.title}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatDate(post.scheduled_at)}
                          <span className="text-slate-300">|</span>
                          <span>{post.author}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => publishMutation.mutate(post.id)}
                        disabled={publishMutation.isPending}
                        className="text-xs rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Şimdi Yayınla
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelMutation.mutate(post.id)}
                        disabled={cancelMutation.isPending}
                        className="text-xs rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="h-3 w-3 mr-1" />
                        İptal
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium">Planlanmış yayın bulunmuyor</p>
                <p className="text-slate-400 text-sm mt-1">
                  Blog yazısı oluştururken yayın tarihini planlayabilirsiniz
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Past Scheduled Posts */}
      {pastPosts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-amber-500/5 overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Geçmiş Planlamalar</CardTitle>
                  <CardDescription>Zamanı geçmiş ve yayınlanmamış yazılar</CardDescription>
                </div>
                <Badge
                  variant="secondary"
                  className="ml-auto px-3 py-1 bg-amber-100 text-amber-700"
                >
                  {pastPosts.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {pastPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors bg-amber-50/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{post.title}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          Planlanan: {formatDate(post.scheduled_at)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => publishMutation.mutate(post.id)}
                        disabled={publishMutation.isPending}
                        className="text-xs rounded-lg text-emerald-600"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Yayınla
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelMutation.mutate(post.id)}
                        disabled={cancelMutation.isPending}
                        className="text-xs rounded-lg text-red-600"
                      >
                        <X className="h-3 w-3 mr-1" />
                        İptal
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
