import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Eye,
  Users,
  TrendingUp,
  Globe,
  MapPin,
  Monitor,
  Clock,
  BarChart3,
  RefreshCw,
  ArrowUpRight,
  Smartphone,
  Tablet,
  Search,
  Loader2,
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Date range options
const DATE_RANGES = [
  { label: '7 Gün', value: 7 },
  { label: '14 Gün', value: 14 },
  { label: '30 Gün', value: 30 },
  { label: '90 Gün', value: 90 },
];

export default function TrafficDashboard() {
  const [dateRange, setDateRange] = useState(30);

  const {
    data: response,
    isLoading,
    refetch,
  } = useQuery<any>({
    queryKey: ['/api/admin/traffic-stats'],
    queryFn: async () => {
      const res = await fetch(`/api/admin/traffic-stats?days=${dateRange}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch traffic stats');
      return res.json();
    },
    refetchInterval: 60000,
  });

  // ALL useMemo hooks MUST be called BEFORE any conditional returns (Rules of Hooks)
  const stats = Array.isArray(response) ? response : response?.daily || [];
  const pageViews = response?.pageViews || [];
  const topPages = response?.topPages || [];
  const locations = useMemo(() => response?.locations || [], [response]);
  const devices = response?.devices || [];
  const browsers = response?.browsers || [];
  const searchTerms = response?.searchTerms || [];

  const handleExportCSV = () => {
    try {
      if (!stats || stats.length === 0) return;
      let csvContent = 'data:text/csv;charset=utf-8,';
      csvContent += 'Tarih,Sayfa Goruntuleme,Tekil Ziyaretci\n';
      stats.forEach((s: any) => {
        const dateFormatted = format(new Date(s.date), 'yyyy-MM-dd');
        csvContent += `${dateFormatted},${s.page_views || 0},${s.unique_visitors || 0}\n`;
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `trafik-istatistikleri-${dateRange}-gun.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('CSV export failed:', error);
    }
  };

  // Chart data - computed synchronously
  const chartData = stats
    .map((s: any) => ({
      date: format(new Date(s.date), 'd MMM', { locale: tr }),
      views: s.page_views,
      visitors: s.unique_visitors,
    }))
    .reverse();

  // Calculate metrics - computed synchronously
  const totalViews =
    stats?.reduce((acc: number, curr: any) => acc + (curr.page_views || 0), 0) || 0;
  const totalVisitors =
    stats?.reduce((acc: number, curr: any) => acc + (curr.unique_visitors || 0), 0) || 0;
  const avgViewsPerDay = stats?.length ? Math.round(totalViews / stats.length) : 0;
  const avgVisitorsPerDay = stats?.length ? Math.round(totalVisitors / stats.length) : 0;

  // Country data (grouped) - MUST be called BEFORE any conditional returns
  const countryData = useMemo(() => {
    const countryMap = new Map<string, { country: string; count: number; cities: Set<string> }>();

    (locations || []).forEach((loc: any) => {
      const country = loc.country || 'Bilinmiyor';
      const existing = countryMap.get(country);
      if (existing) {
        existing.count += loc.count;
        if (loc.city) existing.cities.add(loc.city);
      } else {
        countryMap.set(country, {
          country,
          count: loc.count,
          cities: loc.city ? new Set([loc.city]) : new Set(),
        });
      }
    });

    return Array.from(countryMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [locations]);

  // City data (grouped) - MUST be called BEFORE any conditional returns
  const cityData = useMemo(() => {
    const cityMap = new Map<string, { city: string; country: string; count: number }>();

    (locations || []).forEach((loc: any) => {
      if (!loc.city) return;
      const key = `${loc.city}-${loc.country || 'unknown'}`;
      const existing = cityMap.get(key);
      if (existing) {
        existing.count += loc.count;
      } else {
        cityMap.set(key, {
          city: loc.city,
          country: loc.country || 'Bilinmiyor',
          count: loc.count,
        });
      }
    });

    return Array.from(cityMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [locations]);

  // Map locations - MUST be called BEFORE any conditional returns
  const mapLocations = useMemo(() => {
    const locMap = new Map<string, { country: string; city: string | null; count: number }>();

    (locations || []).forEach((loc: any) => {
      const key = loc.country || 'unknown';
      const existing = locMap.get(key);
      if (existing) {
        existing.count += loc.count;
      } else {
        locMap.set(key, {
          country: loc.country || 'Bilinmiyor',
          city: loc.city,
          count: loc.count,
        });
      }
    });

    return Array.from(locMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }, [locations]);

  const formatTime = (dateStr: string) => {
    return format(new Date(dateStr), 'HH:mm', { locale: tr });
  };

  // Calculate percentage change (mock data for now)
  const viewsChange = 12.5;
  const visitorsChange = 8.3;

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      ) : (
        <>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Trafik Analitiği</h1>
                <p className="text-sm text-slate-500">
                  Ziyaretçi hareketlerini ve sayfa görüntülemelerini takip edin
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Date Range Selector */}
              <div className="flex gap-2">
                {DATE_RANGES.map((range) => (
                  <Button
                    key={range.value}
                    variant={dateRange === range.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateRange(range.value)}
                    className={
                      dateRange === range.value
                        ? 'bg-gradient-to-r from-violet-600 to-purple-600'
                        : ''
                    }
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
              {/* CSV Export Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="gap-2"
                disabled={!stats || stats.length === 0}
              >
                <Download className="h-4 w-4" />
                Dışa Aktar (CSV)
              </Button>
              {/* Refresh Button */}
              <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Yenile
              </Button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl shadow-blue-500/20 overflow-hidden">
                <div className="h-1.5 bg-white/20" />
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-xs font-medium">Toplam Görüntüleme</p>
                      <p className="text-3xl font-bold mt-1">{totalViews.toLocaleString()}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-blue-100">
                        <ArrowUpRight className="h-3 w-3" />+{viewsChange}%
                      </div>
                    </div>
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Eye className="h-6 w-6" />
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
                      <p className="text-emerald-100 text-xs font-medium">Tekil Ziyaretçi</p>
                      <p className="text-3xl font-bold mt-1">{totalVisitors.toLocaleString()}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-emerald-100">
                        <ArrowUpRight className="h-3 w-3" />+{visitorsChange}%
                      </div>
                    </div>
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Users className="h-6 w-6" />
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
              <Card className="border-0 bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-xl shadow-violet-500/20 overflow-hidden">
                <div className="h-1.5 bg-white/20" />
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-violet-100 text-xs font-medium">Günlük Ort. Görüntüleme</p>
                      <p className="text-3xl font-bold mt-1">{avgViewsPerDay.toLocaleString()}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-violet-100">
                        <TrendingUp className="h-3 w-3" />
                        {stats?.length || 0} gün
                      </div>
                    </div>
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <TrendingUp className="h-6 w-6" />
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
              <Card className="border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20 overflow-hidden">
                <div className="h-1.5 bg-white/20" />
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-amber-100 text-xs font-medium">Günlük Ort. Ziyaretçi</p>
                      <p className="text-3xl font-bold mt-1">
                        {avgVisitorsPerDay.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-amber-100">
                        <Globe className="h-3 w-3" />
                        {countryData.length} ülke
                      </div>
                    </div>
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Globe className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Traffic Chart */}
          {chartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-blue-500/5 overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
                <CardHeader className="pb-4 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
                        <BarChart3 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">Trafik Grafiği</CardTitle>
                        <CardDescription>
                          Son {dateRange} günlük ziyaretçi istatistikleri
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-sm text-slate-600">Görüntüleme</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span className="text-sm text-slate-600">Ziyaretçi</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="views"
                          stroke="#3b82f6"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorViews)"
                          name="Görüntüleme"
                        />
                        <Area
                          type="monotone"
                          dataKey="visitors"
                          stroke="#10b981"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorVisitors)"
                          name="Ziyaretçi"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Map & Locations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* World Map */}
            {mapLocations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 overflow-hidden h-full">
                  <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20">
                        <Globe className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Ziyaretçi Haritası</CardTitle>
                        <CardDescription>Ziyaretlerin coğrafi dağılımı</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="h-[350px] rounded-xl overflow-hidden">
                      <MapContainer
                        center={[39, 35]}
                        zoom={2}
                        style={{ height: '100%', width: '100%' }}
                        scrollWheelZoom={false}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {countryData.map((loc, idx) => {
                          // Simple coordinate mapping for demo
                          const coords: Record<string, [number, number]> = {
                            Turkey: [39.9334, 32.8597],
                            'United States': [37.0902, -95.7129],
                            Germany: [51.1657, 10.4515],
                            'United Kingdom': [55.3781, -3.436],
                            France: [46.2276, 2.2137],
                          };
                          const coord = coords[loc.country] || [39, 35];

                          return (
                            <Marker key={idx} position={coord}>
                              <Popup>
                                <div className="text-center">
                                  <p className="font-bold">{loc.country}</p>
                                  <p className="text-sm">{loc.count} ziyaret</p>
                                  <p className="text-xs text-gray-500">{loc.cities.size} şehir</p>
                                </div>
                              </Popup>
                            </Marker>
                          );
                        })}
                      </MapContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Country Ranking */}
            {countryData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-amber-500/5 overflow-hidden h-full">
                  <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
                        <Globe className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Ülke Sıralaması</CardTitle>
                        <CardDescription>En çok ziyaret alan ülkeler</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-100">
                      {countryData.slice(0, 8).map((loc, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Badge
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                idx === 0
                                  ? 'bg-amber-100 text-amber-700'
                                  : idx === 1
                                    ? 'bg-slate-100 text-slate-600'
                                    : idx === 2
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-slate-50 text-slate-500'
                              }`}
                            >
                              {idx + 1}
                            </Badge>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">{loc.country}</p>
                              <p className="text-xs text-slate-500">{loc.cities.size} şehir</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-slate-900">
                              {loc.count.toLocaleString()}
                            </p>
                            <p className="text-xs text-slate-500">ziyaret</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* City Ranking */}
          {cityData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-violet-500/5 overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />
                <CardHeader className="pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                      <MapPin className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Şehir Sıralaması</CardTitle>
                      <CardDescription>En çok ziyaret alan şehirler</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100">
                    {cityData.slice(0, 10).map((loc, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Badge
                            variant="outline"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-slate-50 text-slate-600"
                          >
                            {idx + 1}
                          </Badge>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate">{loc.city}</p>
                            <p className="text-xs text-slate-500">{loc.country}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-slate-900">
                            {loc.count.toLocaleString()}
                          </p>
                          <p className="text-xs text-slate-500">ziyaret</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Top Pages & Recent Views */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Pages */}
            {topPages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-blue-500/5 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
                        <Monitor className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">En Çok Görüntülenen Sayfalar</CardTitle>
                        <CardDescription>
                          Son {dateRange} günde en çok ziyaret edilen sayfalar
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-100">
                      {topPages.slice(0, 10).map((page: any, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Badge
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                idx === 0
                                  ? 'bg-amber-100 text-amber-700'
                                  : idx === 1
                                    ? 'bg-slate-100 text-slate-600'
                                    : idx === 2
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-slate-50 text-slate-500'
                              }`}
                            >
                              {idx + 1}
                            </Badge>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">{page.path}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="text-right">
                              <p className="text-sm font-bold text-slate-900">
                                {page.views.toLocaleString()}
                              </p>
                              <p className="text-xs text-slate-500">görüntüleme</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Recent Page Views */}
            {pageViews.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-emerald-500/5 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Son Ziyaretler</CardTitle>
                        <CardDescription>Son 24 saatteki sayfa ziyaretleri</CardDescription>
                      </div>
                      <Badge
                        variant="secondary"
                        className="ml-auto px-3 py-1 bg-emerald-100 text-emerald-700"
                      >
                        {pageViews.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-100">
                      {pageViews.slice(0, 15).map((view: any, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600">
                              <Monitor className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">{view.path}</p>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                {view.country && (
                                  <>
                                    <MapPin className="h-3 w-3" />
                                    <span>
                                      {view.city ? `${view.city}, ` : ''}
                                      {view.country}
                                    </span>
                                    <span className="text-slate-300">|</span>
                                  </>
                                )}
                                <Clock className="h-3 w-3" />
                                <span>{formatTime(view.created_at)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs text-slate-400 truncate max-w-[100px]">
                              {view.ip_address || 'Anonim'}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Device, Browser & Search Terms */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Device Distribution */}
            {devices.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-cyan-500/5 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
                        <Smartphone className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Cihaz Dağılımı</CardTitle>
                        <CardDescription>Ziyaretlerin cihazlara göre dağılımı</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {devices.map((d: any, idx: number) => {
                      const total = devices.reduce((sum: number, dev: any) => sum + dev.count, 0);
                      const percentage = total > 0 ? Math.round((d.count / total) * 100) : 0;

                      const iconMap: Record<string, any> = {
                        Mobile: Smartphone,
                        Tablet: Tablet,
                        Desktop: Monitor,
                      };
                      const Icon = iconMap[d.device] || Monitor;

                      const colorMap: Record<string, string> = {
                        Mobile: 'from-pink-500 to-rose-500',
                        Tablet: 'from-amber-500 to-orange-500',
                        Desktop: 'from-blue-500 to-cyan-500',
                      };

                      return (
                        <motion.div
                          key={d.device}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className={`p-2 rounded-lg bg-gradient-to-br ${colorMap[d.device] || 'from-slate-500 to-slate-600'}`}
                              >
                                <Icon className="h-4 w-4 text-white" />
                              </div>
                              <span className="text-sm font-medium text-slate-900">{d.device}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-bold text-slate-900">
                                {d.count.toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-500 ml-1">({percentage}%)</span>
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Browser Distribution */}
            {browsers.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-purple-500/5 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-purple-500 via-violet-500 to-fuchsia-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg shadow-purple-500/20">
                        <Globe className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Tarayıcı Dağılımı</CardTitle>
                        <CardDescription>Ziyaretlerin tarayıcılara göre dağılımı</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {browsers.slice(0, 6).map((b: any, idx: number) => {
                      const total = browsers.reduce((sum: number, br: any) => sum + br.count, 0);
                      const percentage = total > 0 ? Math.round((b.count / total) * 100) : 0;

                      const colorMap: Record<string, string> = {
                        Chrome: 'from-green-500 to-emerald-500',
                        Safari: 'from-blue-500 to-cyan-500',
                        Firefox: 'from-orange-500 to-amber-500',
                        Edge: 'from-blue-600 to-indigo-600',
                        Opera: 'from-red-500 to-rose-500',
                        'Internet Explorer': 'from-slate-500 to-slate-600',
                        'Samsung Internet': 'from-pink-500 to-purple-500',
                      };

                      return (
                        <motion.div
                          key={b.browser}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-3 h-3 rounded-full bg-gradient-to-r ${colorMap[b.browser] || 'from-slate-400 to-slate-500'}`}
                              />
                              <span className="text-sm font-medium text-slate-900">
                                {b.browser}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-bold text-slate-900">
                                {b.count.toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-500 ml-1">({percentage}%)</span>
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Search Terms */}
            {searchTerms.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
              >
                <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-amber-500/5 overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
                  <CardHeader className="pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
                        <Search className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Arama Terimleri</CardTitle>
                        <CardDescription>
                          Kullanıcıların sizi bulduğu arama kelimeleri
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-100">
                      {searchTerms.slice(0, 10).map((term: any, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Badge
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                idx === 0
                                  ? 'bg-amber-100 text-amber-700'
                                  : idx === 1
                                    ? 'bg-slate-100 text-slate-600'
                                    : idx === 2
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-slate-50 text-slate-500'
                              }`}
                            >
                              {idx + 1}
                            </Badge>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">{term.term}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-slate-900">{term.count}</p>
                            <p className="text-xs text-slate-500">arama</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
