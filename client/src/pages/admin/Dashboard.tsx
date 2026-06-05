import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  FileText,
  Calculator,
  MessageSquare,
  FolderTree,
  CheckCircle2,
  Users,
  Star,
  Mail,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Activity,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  UserPlus,
  Pencil,
  Trash2,
  LogIn,
  Plus,
} from 'lucide-react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';
import type { Category, Calculation, BlogPost, Comment, Feedback, User } from '@shared/schema';
import { DashboardHeader, StatCards, QuickActions, SystemHealth } from './dashboard/index';

interface PopularCalculation extends Calculation {
  views: number;
  usageCount: number;
}

interface PdfRow {
  idx: number;
  title: string;
  category: string;
  views: number;
  usage: number;
}

interface DashboardStats {
  counts: {
    categories: number;
    calculations: number;
    blogPosts: number;
    publishedBlogs: number;
    draftBlogs: number;
    comments: number;
    pendingComments: number;
    feedback: number;
    unreadFeedback: number;
    users: number;
    media: number;
  };
  traffic: {
    last30Days: { pageViews: number; uniqueVisitors: number };
    last7Days: { pageViews: number };
    growth: number;
  };
  recentActivity: Array<{
    id: string;
    userId: string | null;
    username: string | null;
    action: string;
    entityType: string;
    entityName: string | null;
    createdAt: string | null;
  }>;
}

const gradientCards = [
  {
    name: 'Toplam Hesaplama',
    icon: Calculator,
    color: 'from-violet-500 via-purple-500 to-indigo-600',
    bgColor: 'bg-violet-500',
    lightColor: 'text-violet-100',
    accentColor: 'bg-violet-200',
  },
  {
    name: 'Blog Yazıları',
    icon: FileText,
    color: 'from-blue-500 via-cyan-500 to-sky-600',
    bgColor: 'bg-blue-500',
    lightColor: 'text-blue-100',
    accentColor: 'bg-blue-200',
  },
  {
    name: 'Kullanıcılar',
    icon: Users,
    color: 'from-cyan-500 via-teal-500 to-emerald-600',
    bgColor: 'bg-cyan-500',
    lightColor: 'text-cyan-100',
    accentColor: 'bg-cyan-200',
  },
  {
    name: 'Mesajlar',
    icon: Mail,
    color: 'from-emerald-500 via-teal-500 to-green-600',
    bgColor: 'bg-emerald-500',
    lightColor: 'text-emerald-100',
    accentColor: 'bg-emerald-200',
  },
  {
    name: 'Yorumlar',
    icon: MessageSquare,
    color: 'from-orange-500 via-red-500 to-pink-600',
    bgColor: 'bg-orange-500',
    lightColor: 'text-orange-100',
    accentColor: 'bg-orange-200',
  },
];

const actionIcons: Record<string, typeof Activity> = {
  create: Plus,
  update: Pencil,
  delete: Trash2,
  login: LogIn,
  restore: ArrowUpRight,
};

const actionColors: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-600',
  update: 'bg-blue-100 text-blue-600',
  delete: 'bg-red-100 text-red-600',
  login: 'bg-green-100 text-green-600',
  restore: 'bg-amber-100 text-amber-600',
};

const entityLabels: Record<string, string> = {
  category: 'Kategori',
  calculation: 'Hesaplama',
  blog_post: 'Blog',
  comment: 'Yorum',
  feedback: 'Mesaj',
  user: 'Kullanıcı',
  media: 'Medya',
};

const actionLabels: Record<string, string> = {
  create: 'oluşturdu',
  update: 'güncelledi',
  delete: 'sildi',
  login: 'giriş yaptı',
  restore: 'geri yükledi',
};

export default function AdminDashboard() {
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 1000 * 60 * 5,
  });

  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 1000 * 60 * 5,
  });

  const { data: blogs } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
    staleTime: 1000 * 60 * 5,
  });

  const { data: comments } = useQuery<Comment[]>({
    queryKey: ['/api/comments'],
    staleTime: 1000 * 60 * 2,
  });

  const { data: feedbacks } = useQuery<Feedback[]>({
    queryKey: ['/api/feedback'],
    staleTime: 1000 * 60 * 2,
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    staleTime: 1000 * 60 * 5,
  });

  const { data: dashboardStats } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/dashboard-stats'],
    staleTime: 1000 * 60 * 2,
  });

  // WebSocket/SSE disabled on Vercel serverless
  const wsConnected = false;

  const dashboardCounts = dashboardStats?.counts;
  const totalCategories = dashboardCounts?.categories ?? categories?.length ?? 0;
  const totalCalculations = dashboardCounts?.calculations ?? calculations?.length ?? 0;
  const publishedBlogs =
    dashboardCounts?.publishedBlogs ?? blogs?.filter((b) => b.published)?.length ?? 0;
  const draftBlogs = dashboardCounts?.draftBlogs ?? blogs?.filter((b) => !b.published)?.length ?? 0;
  const totalComments = dashboardCounts?.comments ?? comments?.length ?? 0;
  const pendingComments =
    dashboardCounts?.pendingComments ?? comments?.filter((c) => !c.approved)?.length ?? 0;
  const unreadMessages =
    dashboardCounts?.unreadFeedback ?? feedbacks?.filter((f) => !f.isRead)?.length ?? 0;

  const systemHealth = {
    uptime: 99.9,
    responseTime: 45,
    storageUsed: 68,
    databaseConnections: 12,
  };

  const [categoryPage, setCategoryPage] = useState(1);
  const [blogPage, setBlogPage] = useState(1);
  const [calculationPage, setCalculationPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const categoryStats =
    categories
      ?.map((cat) => ({
        name: cat.name,
        count: calculations?.filter((calc) => calc.categoryId === cat.id)?.length || 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10) || [];

  const categoryTotalPages = Math.ceil(categoryStats.length / ITEMS_PER_PAGE) || 1;
  const paginatedCategories = categoryStats.slice(
    (categoryPage - 1) * ITEMS_PER_PAGE,
    categoryPage * ITEMS_PER_PAGE,
  );

  const recentBlogs =
    blogs?.slice().sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    }) || [];

  const blogTotalPages = Math.ceil(recentBlogs.length / ITEMS_PER_PAGE) || 1;
  const paginatedBlogs = recentBlogs.slice(
    (blogPage - 1) * ITEMS_PER_PAGE,
    blogPage * ITEMS_PER_PAGE,
  );

  const popularCalculations = useMemo(() => {
    if (!calculations) return [];
    return calculations
      .slice(0, 10)
      .map((calc) => ({
        ...calc,
        views: (calc as any).viewCount ?? 0,
        usageCount: (calc as any).usageCount ?? 0,
      }))
      .sort((a, b) => b.views - a.views);
  }, [calculations]);

  const calculationTotalPages = Math.ceil(popularCalculations.length / ITEMS_PER_PAGE) || 1;
  const paginatedCalculations = popularCalculations.slice(
    (calculationPage - 1) * ITEMS_PER_PAGE,
    calculationPage * ITEMS_PER_PAGE,
  );

  const exportPopularCSV = (data: PopularCalculation[]) => {
    if (!data || data.length === 0) return;
    const csvRows = [
      ['Başlık', 'Kategori', 'Görüntülenme', 'Kullanım'],
      ...data.map((d) => [
        d.title,
        categories?.find((c) => c.id === d.categoryId)?.name || 'Genel',
        d.views,
        d.usageCount,
      ]),
    ];
    const csvContent = csvRows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'popular_calculations.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const exportPopularPDF = async (data: PopularCalculation[]) => {
    if (!data || data.length === 0) return;
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);
      const pdf = new jsPDF('p', 'pt', 'a4');
      pdf.setFontSize(12);
      pdf.text('Popüler Hesaplamalar', 40, 40);
      const columns = [
        { header: '#', dataKey: 'idx' as keyof PdfRow },
        { header: 'Başlık', dataKey: 'title' as keyof PdfRow },
        { header: 'Kategori', dataKey: 'category' as keyof PdfRow },
        { header: 'Görüntüleme', dataKey: 'views' as keyof PdfRow },
        { header: 'Kullanım', dataKey: 'usage' as keyof PdfRow },
      ];
      const rows: PdfRow[] = data.map((d, i) => ({
        idx: i + 1,
        title: d.title,
        category: categories?.find((c) => c.id === d.categoryId)?.name || 'Genel',
        views: d.views,
        usage: d.usageCount,
      }));
      autoTable(pdf, {
        head: [columns.map((c) => c.header)],
        body: rows.map((r) => columns.map((c) => r[c.dataKey])),
        startY: 60,
      });
      pdf.save('popular_calculations.pdf');
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const el = document.querySelector('[aria-label="Mesajları Yönet"]') as HTMLElement | null;
        el?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleExportCSV = useCallback(() => {
    exportPopularCSV(popularCalculations);
  }, [popularCalculations]);

  const handleExportPDF = useCallback(() => {
    exportPopularPDF(popularCalculations);
  }, [popularCalculations]);

  const statsData = [
    {
      label: 'Toplam Hesaplama',
      value: totalCalculations,
      icon: Calculator,
      sub: '100% Aktif',
      color: gradientCards[0]!,
      trend: '+12%',
      trendUp: true,
    },
    {
      label: 'Blog Yazıları',
      value: publishedBlogs,
      icon: FileText,
      sub: `${draftBlogs} taslak`,
      color: gradientCards[1]!,
      trend: '+8%',
      trendUp: true,
    },
    {
      label: 'Kullanıcılar',
      value: dashboardStats?.counts.users ?? users?.length ?? 0,
      icon: Users,
      sub: `${dashboardStats?.counts.users ?? 0} aktif`,
      color: gradientCards[2]!,
      trend: '+15%',
      trendUp: true,
    },
    {
      label: 'Mesajlar',
      value: dashboardStats?.counts.feedback ?? feedbacks?.length ?? 0,
      icon: Mail,
      sub: `${unreadMessages} okunmamış`,
      color: gradientCards[3]!,
      trend: `${dashboardStats?.traffic.growth ?? 0}%`,
      trendUp: (dashboardStats?.traffic.growth ?? 0) >= 0,
    },
    {
      label: 'Yorumlar',
      value: totalComments,
      icon: MessageSquare,
      sub: `${pendingComments} bekliyor`,
      color: gradientCards[4]!,
      trend: '+23%',
      trendUp: true,
    },
  ];

  const quickActions = [
    {
      href: '/admin/kategoriler',
      label: 'Kategori Ekle',
      desc: 'Yeni hesaplama kategorisi',
      icon: FolderTree,
      color: 'emerald',
      badge: null,
    },
    {
      href: '/admin/hesaplamalar',
      label: 'Hesaplama Ekle',
      desc: 'Yeni finansal hesaplama aracı',
      icon: Calculator,
      color: 'indigo',
      badge: null,
    },
    {
      href: '/admin/blog',
      label: 'Blog Yazısı Ekle',
      desc: 'Yeni içerik yayınla',
      icon: FileText,
      color: 'blue',
      badge: null,
    },
    {
      href: '/admin/yorumlar',
      label: 'Yorumları Yönet',
      desc: 'Blog yorumları ve onaylar',
      icon: MessageSquare,
      color: 'amber',
      badge: pendingComments,
      badgeColor: 'secondary',
    },
    {
      href: '/admin/mesajlar',
      label: 'Mesajları Yönet',
      desc: 'Gelen kutusu ve geri bildirimler',
      icon: Mail,
      color: 'rose',
      badge: unreadMessages,
      badgeColor: 'destructive',
    },
    {
      href: '/admin/kullanicilar',
      label: 'Kullanıcı Yönetimi',
      desc: 'Sistem kullanıcılarını yönet',
      icon: Users,
      color: 'cyan',
      badge: null,
    },
  ];

  const PaginationControls = ({
    currentPage,
    totalPages,
    onPageChange,
  }: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  }) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-center gap-2 mt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="rounded-lg"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-slate-600 px-2">
          Sayfa {currentPage} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="rounded-lg"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <DashboardHeader wsConnected={wsConnected} />
      {/* System Health - En Üstte */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="border border-slate-200 bg-white shadow-lg shadow-purple-500/10 overflow-hidden">
          <CardContent className="p-6">
            <SystemHealth systemHealth={systemHealth} wsConnected={wsConnected} />
          </CardContent>
        </Card>
      </motion.div>
      <StatCards statsData={statsData} />
      <QuickActions quickActions={quickActions} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border border-slate-200 bg-white shadow-lg shadow-purple-500/10 overflow-hidden">
          <CardHeader className="pb-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
                  <FolderTree className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">
                    Kategori Dağılımı
                  </CardTitle>
                  <CardDescription className="text-slate-500">
                    Hesaplamaların kategori bazlı dağılımı
                  </CardDescription>
                </div>
              </div>
              <Badge variant="secondary" className="w-fit bg-slate-100 text-slate-700">
                {categoryStats.length} kategori
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Kategori Kartları */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {categoryStats.slice(0, 6).map((cat, idx) => (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                    idx === 0
                      ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200'
                      : idx === 1
                        ? 'bg-gradient-to-br from-slate-50 to-gray-100 border-slate-200'
                        : idx === 2
                          ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200'
                          : 'bg-gradient-to-br from-white to-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold text-slate-900">{cat.name}</span>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md"
                      style={{
                        background: [
                          '#10b981',
                          '#6366f1',
                          '#f59e0b',
                          '#ef4444',
                          '#8b5cf6',
                          '#ec4899',
                          '#06b6d4',
                          '#f97316',
                        ][idx % 8],
                      }}
                    >
                      {cat.count}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">hesaplama</span>
                    <span className="font-semibold text-slate-700">
                      {totalCalculations > 0
                        ? ((cat.count / totalCalculations) * 100).toFixed(1)
                        : 0}
                      %
                    </span>
                  </div>
                  {/* Mini Progress Bar */}
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${totalCalculations > 0 ? (cat.count / totalCalculations) * 100 : 0}%`,
                      }}
                      transition={{ duration: 0.8, delay: 0.3 + idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{
                        background: [
                          '#10b981',
                          '#6366f1',
                          '#f59e0b',
                          '#ef4444',
                          '#8b5cf6',
                          '#ec4899',
                          '#06b6d4',
                          '#f97316',
                        ][idx % 8],
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {categoryStats.length === 0 && (
              <div className="text-center py-12">
                <FolderTree className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Henüz kategori bulunmuyor</p>
                <p className="text-slate-400 text-sm mt-1">Kategori ekleyerek başlayın</p>
              </div>
            )}
            <PaginationControls
              currentPage={categoryPage}
              totalPages={categoryTotalPages}
              onPageChange={setCategoryPage}
            />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-purple-500/5 overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-lg shadow-yellow-500/20">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Popüler Hesaplamalar</CardTitle>
                  <CardDescription>En çok görüntülenen hesaplama araçları</CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportCSV}
                  className="rounded-lg"
                >
                  CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  className="rounded-lg"
                >
                  PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-medium">#</th>
                    <th className="pb-3 font-medium">Hesaplama</th>
                    <th className="pb-3 font-medium">Kategori</th>
                    <th className="pb-3 font-medium text-right">Görüntülenme</th>
                    <th className="pb-3 font-medium text-right">Kullanım</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedCalculations.map((calc, idx) => (
                    <motion.tr
                      key={calc.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 text-sm text-slate-500">
                        {(calculationPage - 1) * ITEMS_PER_PAGE + idx + 1}
                      </td>
                      <td className="py-3">
                        <Link href={`/hesaplama/${calc.slug}`}>
                          <span className="font-medium text-slate-900 hover:text-green-600 transition-colors cursor-pointer">
                            {calc.title}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 text-sm text-slate-500">
                        {categories?.find((c) => c.id === calc.categoryId)?.name || 'Genel'}
                      </td>
                      <td className="py-3 text-sm text-slate-500 text-right font-mono">
                        {(calc.views ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 text-sm text-slate-500 text-right font-mono">
                        {(calc.usageCount ?? 0).toLocaleString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {popularCalculations.length === 0 && (
                <div className="text-center py-12">
                  <Calculator className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Henüz hesaplama bulunmuyor</p>
                </div>
              )}
            </div>
            <PaginationControls
              currentPage={calculationPage}
              totalPages={calculationTotalPages}
              onPageChange={setCalculationPage}
            />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-purple-500/5 overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg shadow-green-500/20">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Son Eklenen İçerikler</CardTitle>
                  <CardDescription>En son eklenen blog yazıları</CardDescription>
                </div>
              </div>
              <Badge variant="secondary" className="w-fit">
                {recentBlogs.length} / 10 yazı
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-medium">#</th>
                    <th className="pb-3 font-medium">Blog Yazısı</th>
                    <th className="pb-3 font-medium">Kategori</th>
                    <th className="pb-3 font-medium">Yazar</th>
                    <th className="pb-3 font-medium">Durum</th>
                    <th className="pb-3 font-medium text-right">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedBlogs.map((blog, idx) => (
                    <motion.tr
                      key={blog.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 text-sm text-slate-500">
                        {(blogPage - 1) * ITEMS_PER_PAGE + idx + 1}
                      </td>
                      <td className="py-3">
                        <Link href={`/blog/${blog.slug}`}>
                          <span className="font-medium text-slate-900 hover:text-green-600 transition-colors cursor-pointer line-clamp-1">
                            {blog.title}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 text-sm text-slate-500">{blog.category || 'Genel'}</td>
                      <td className="py-3 text-sm text-slate-500">{blog.author || 'Bilinmiyor'}</td>
                      <td className="py-3">
                        <Badge
                          variant={blog.published ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {blog.published ? 'Yayında' : 'Taslak'}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm text-slate-500 text-right">
                        {blog.createdAt && new Date(blog.createdAt).toLocaleDateString('tr-TR')}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {recentBlogs.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Henüz blog yazısı yok</p>
                </div>
              )}
            </div>
            <PaginationControls
              currentPage={blogPage}
              totalPages={blogTotalPages}
              onPageChange={setBlogPage}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Traffic Overview & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-blue-500/5 overflow-hidden h-full">
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
                  <Eye className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Trafik Özeti</CardTitle>
                  <CardDescription>Son 30 günün görüntülenme istatistikleri</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100">
                  <div className="text-3xl font-bold text-blue-600">
                    {(dashboardStats?.traffic.last30Days.pageViews ?? 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">Sayfa Görüntülenme (30g)</div>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100">
                  <div className="text-3xl font-bold text-emerald-600">
                    {(dashboardStats?.traffic.last30Days.uniqueVisitors ?? 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">Benzersiz Ziyaretçi (30g)</div>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
                  <div className="text-3xl font-bold text-purple-600">
                    {(dashboardStats?.traffic.last7Days.pageViews ?? 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">Haftalık Görüntülenme</div>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100">
                  <div className="flex items-center gap-2">
                    <div className="text-3xl font-bold text-amber-600">
                      {dashboardStats?.traffic.growth ?? 0}%
                    </div>
                    {(dashboardStats?.traffic.growth ?? 0) >= 0 ? (
                      <ArrowUpRight className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">Aylık Büyüme</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-teal-500/5 overflow-hidden h-full">
            <CardHeader className="pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl shadow-lg shadow-teal-500/20">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Son Aktiviteler</CardTitle>
                    <CardDescription>En son admin aksiyonları</CardDescription>
                  </div>
                </div>
                <Link href="/admin/aktivite-logu">
                  <Button variant="outline" size="sm" className="rounded-lg text-xs">
                    Tümünü Gör
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {dashboardStats?.recentActivity && dashboardStats.recentActivity.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {dashboardStats.recentActivity.slice(0, 8).map((log, idx) => {
                    const ActionIcon = actionIcons[log.action] || Activity;
                    return (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors"
                      >
                        <div
                          className={`p-1.5 rounded-lg ${actionColors[log.action] || 'bg-gray-100 text-gray-600'}`}
                        >
                          <ActionIcon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-700 truncate">
                            <span className="font-medium">{log.username || 'Sistem'}</span>{' '}
                            <span className="text-slate-500">
                              {actionLabels[log.action] || log.action}
                            </span>{' '}
                            {log.entityName && (
                              <span className="text-slate-600 truncate">{log.entityName}</span>
                            )}
                          </p>
                        </div>
                        <div className="text-xs text-slate-400 shrink-0">
                          {log.createdAt &&
                            new Date(log.createdAt).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Activity className="h-10 w-10 text-slate-300 mb-3" />
                  <p className="text-slate-500 text-sm">Henüz aktivite yok</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
