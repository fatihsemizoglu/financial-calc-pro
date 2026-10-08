import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Car,
  Home,
  Receipt,
  BarChart3,
  Building2,
  FileText,
  Building,
  Handshake,
  Bell,
  BookOpen,
  Shield,
  BellOff,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';
import TaxCalendarReminderButton from '@/components/TaxCalendarReminderButton';

const ICON_MAP: Record<string, typeof Car> = {
  car: Car,
  home: Home,
  receipt: Receipt,
  chart: BarChart3,
  building: Building2,
  'file-text': FileText,
  'building-2': Building,
  handshake: Handshake,
  book: BookOpen,
  shield: Shield,
};

interface Beyanname {
  tax_type: string;
  slug: string;
  display_name: string;
  description: string;
  period_type:
    | 'monthly'
    | 'yearly'
    | 'quarterly'
    | 'semi_annual'
    | 'semi_monthly_first'
    | 'semi_monthly_second';
  period_label: string;
  period_filter: 'aylik' | '3aylik' | '6aylik' | 'yillik';
  category: 'vergi' | 'sgk' | 'beyanname' | 'odeme' | 'defter';
  color: string;
  icon: string;
  link: string;
  notes?: string;
  occurrences: string[];
}

interface TaxCalendarResponse {
  calendar: any[];
  beyannameler: Beyanname[];
  upcoming: any[];
  year: number;
}

const MONTHS_TR = [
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
const MONTHS_TR_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];
const MONTHS_TR_FULL = [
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

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const FILTERS = [
  { key: 'all', label: 'Tümü' },
  { key: 'aylik', label: 'Aylık' },
  { key: '3aylik', label: '3 Aylık' },
  { key: '6aylik', label: '6 Aylık' },
  { key: 'yillik', label: 'Yıllık' },
] as const;
type FilterKey = (typeof FILTERS)[number]['key'];

function formatLongDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_TR_FULL[d.getMonth()]} ${d.getFullYear()}, ${
    ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][d.getDay()]
  }`;
}

function formatShortDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_TR_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

function daysBetween(a: Date, b: Date): number {
  const aMid = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const bMid = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((aMid - bMid) / (1000 * 60 * 60 * 24));
}

function urgencyTone(days: number): {
  bg: string;
  text: string;
  border: string;
  ring?: string;
  glow?: string;
} {
  if (days <= 0) {
    return {
      bg: 'bg-rose-500',
      text: 'text-white',
      border: 'border-rose-500',
      glow: 'shadow-rose-500/30',
    };
  }
  if (days <= 5) {
    return {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
    };
  }
  if (days <= 14) {
    return {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
    };
  }
  if (days <= 30) {
    return {
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      border: 'border-sky-100',
    };
  }
  return {
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    border: 'border-slate-200',
  };
}

interface DeadlineRow {
  beyanname: Beyanname;
  date: Date;
  daysFromNow: number;
}

function flattenOccurrences(
  beyannameler: Beyanname[],
  filter: FilterKey,
  year: number,
): DeadlineRow[] {
  const list: DeadlineRow[] = [];
  const now = new Date();

  for (const b of beyannameler) {
    if (filter !== 'all' && b.period_filter !== filter) continue;

    for (const occ of b.occurrences) {
      const d = new Date(occ);
      if (d.getFullYear() !== year) continue;
      list.push({
        beyanname: b,
        date: d,
        daysFromNow: daysBetween(d, now),
      });
    }
  }

  list.sort((a, b) => a.date.getTime() - b.date.getTime());
  return list;
}

export default function TaxCalendarPage() {
  const [now] = useState(() => new Date());
  const [year, setYear] = useState<number>(now.getFullYear());
  const [activeMonth, setActiveMonth] = useState<number | null>(now.getMonth() + 1);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const { data, isLoading } = useQuery<TaxCalendarResponse>({
    queryKey: ['/api/newsletter/tax-calendar', { year }],
    queryFn: async () => {
      const res = await fetch(`/api/newsletter/tax-calendar?year=${year}`);
      if (!res.ok) throw new Error('Takvim yüklenemedi');
      return res.json();
    },
    staleTime: 60 * 60 * 1000,
  });

  const { data: reminders } = useQuery<any[]>({
    queryKey: ['/api/newsletter/tax-reminders'],
    queryFn: async () => {
      const res = await fetch('/api/newsletter/tax-reminders');
      if (!res.ok) throw new Error('Hatırlatmalar yüklenemedi');
      return res.json();
    },
    staleTime: 60 * 60 * 1000,
  });

  const beyannameler = useMemo(() => data?.beyannameler ?? [], [data]);

  const allRows = useMemo(
    () => flattenOccurrences(beyannameler, filter, year),
    [beyannameler, filter, year],
  );

  const upcoming = useMemo(() => allRows.filter((r) => r.daysFromNow >= 0).slice(0, 6), [allRows]);

  const heroRow = upcoming[0];

  const monthsWithRows = useMemo(() => {
    const map = new Map<number, DeadlineRow[]>();
    for (const r of allRows) {
      const m = r.date.getMonth() + 1;
      if (!map.has(m)) map.set(m, []);
      map.get(m)!.push(r);
    }
    return map;
  }, [allRows]);

  const monthsToShow = useMemo(() => {
    if (filter !== 'all' && filter !== 'aylik' && filter !== '3aylik') {
      return Array.from(monthsWithRows.keys()).sort((a, b) => a - b);
    }
    if (activeMonth != null) {
      return [activeMonth];
    }
    const out: number[] = [];
    for (let m = 1; m <= 12; m++) {
      if (monthsWithRows.has(m) || allRows.some((r) => r.date.getMonth() + 1 === m)) {
        out.push(m);
      }
    }
    return out;
  }, [activeMonth, monthsWithRows, allRows, filter]);

  const stats = useMemo(() => {
    const thisMonthRows = allRows.filter(
      (r) => r.date.getMonth() === now.getMonth() && r.date.getFullYear() === now.getFullYear(),
    );
    const urgent = allRows.filter((r) => r.daysFromNow >= 0 && r.daysFromNow <= 5);
    return {
      thisMonth: thisMonthRows.length,
      urgent: urgent.length,
      total: allRows.length,
    };
  }, [allRows, now]);

  const handleYearChange = (y: number) => {
    setYear(y);
    setExpandedSlug(null);
  };

  return (
    <div className="min-h-screen bg-[#fafbff]">
      <style>{`
        .tx-pill { display:inline-flex; align-items:center; gap:.5rem; padding:.5rem .9rem; border-radius:9999px; font-size:13px; font-weight:600; color:#475569; transition:all .15s ease; }
        .tx-pill:hover { background:#f1f5f9; color:#0f172a; }
        .tx-pill.active { background: linear-gradient(135deg,#0ea5e9,#0284c7); color:white; box-shadow: 0 6px 18px -6px rgba(14,165,233,.45); }
        .tx-pill.active .pill-dot { background:white; }
        .pill-dot { width:6px; height:6px; border-radius:9999px; background:#0ea5e9; }
        .tx-fade-past { filter: saturate(.55); opacity:.55; }
        .tx-fade-past .tx-day-num { color:#94a3b8 !important; }
        .tx-fade-past .tx-day-month { color:#cbd5e1 !important; }
        .tx-row { transition: background .15s ease; }
        .tx-row:hover { background:#f0f9ff; }
      `}</style>

      <div className="max-w-[1128px] mx-auto px-3 md:px-5 pt-3 md:pt-6 pb-20">
        <nav className="flex items-center gap-1.5 text-[12px] text-gray-400 mb-5">
          <Link href="/" className="hover:text-sky-600 transition">
            Ana Sayfa
          </Link>
          <span>›</span>
          <span className="text-gray-500">Beyanname Takvimi {year}</span>
        </nav>

        <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-4 mb-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-sky-100/70 relative overflow-hidden shadow-[0_8px_30px_-12px_rgba(2,132,199,0.18)]">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-sky-100 to-cyan-50 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 -right-8 w-32 h-32 bg-gradient-to-br from-sky-200/40 to-transparent rounded-full blur-2xl pointer-events-none" />

            <div className="relative">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-[10.5px] font-bold tracking-wider uppercase border border-sky-100">
                  <CalendarDays className="w-3 h-3" />
                  {year} Vergi Takvimi
                </div>

                <div className="inline-flex items-center gap-0.5 bg-slate-100 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => handleYearChange(year - 1)}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-white hover:shadow-sm transition"
                    aria-label={`${year - 1} yılı`}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 h-7 inline-flex items-center text-[13px] font-bold text-sky-700 bg-white rounded-lg shadow-sm tabular-nums">
                    {year}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleYearChange(year + 1)}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-white hover:shadow-sm transition"
                    aria-label={`${year + 1} yılı`}
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h1 className="text-[28px] md:text-[38px] font-extrabold text-slate-900 tracking-tight leading-[1.05] mt-3">
                Beyannameler için
                <span className="bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 bg-clip-text text-transparent">
                  {' '}
                  tek takvim.
                </span>
              </h1>
              <p className="text-[13.5px] md:text-[14.5px] text-slate-500 mt-2.5 max-w-md leading-relaxed">
                KDV, Muhtasar, SGK, ÖTV, GEKAP — bütün son tarihler tek yerde. Yaklaşanlar üstte,
                sırada bekleyenler hazır.
              </p>

              {heroRow ? (
                <button
                  type="button"
                  onClick={() => setExpandedSlug(heroRow.beyanname.slug)}
                  className="block mt-6 group text-left w-full"
                >
                  <div className="text-[10.5px] font-bold text-sky-700/70 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                    Sıradaki son tarih
                  </div>
                  <div className="flex items-end gap-4">
                    <div className="text-[68px] md:text-[88px] font-black leading-[0.9] tracking-tighter bg-gradient-to-br from-sky-700 to-sky-400 bg-clip-text text-transparent tabular-nums">
                      {Math.max(heroRow.daysFromNow, 0)}
                    </div>
                    <div className="pb-2.5 md:pb-4">
                      <div className="text-[13px] text-slate-500 font-bold uppercase tracking-wider">
                        gün
                      </div>
                      <div className="text-[15px] font-bold text-slate-900 group-hover:text-sky-600 transition leading-tight mt-0.5 max-w-[260px] truncate">
                        {heroRow.beyanname.display_name}
                      </div>
                      <div className="text-[12px] text-slate-500 mt-0.5">
                        {formatLongDate(heroRow.date)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 h-1.5 bg-sky-50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(5, 100 - heroRow.daysFromNow * 3.3))}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    <span>30 gün önce</span>
                    <span className="text-sky-600">Bugün</span>
                  </div>
                </button>
              ) : (
                <div className="mt-6 text-slate-400 text-sm">
                  Bu yıl için planlanmış bir son tarih bulunmuyor.
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
            <StatCard
              tone="sky"
              icon={<CalendarDays className="w-5 h-5" />}
              label="Bu Ay"
              value={stats.thisMonth}
              suffix="bildirim"
            />
            <StatCard
              tone="rose"
              icon={<Clock className="w-5 h-5" />}
              label="Acil"
              value={stats.urgent}
              suffix="≤5 gün kaldı"
            />
            <StatCard
              tone="emerald"
              icon={<CheckCircle2 className="w-5 h-5" />}
              label="Toplam"
              value={stats.total}
              suffix={`${year} yılı`}
            />
          </div>
        </section>

        {reminders && reminders.length > 0 && (
          <section className="mb-5">
            <div className="bg-white rounded-2xl border border-amber-100/50 overflow-hidden shadow-lg shadow-amber-500/5">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 border-b border-amber-100/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
                    <Bell className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      Yaklaşan Vergi Hatırlatmaları
                    </h3>
                    <p className="text-[11px] text-amber-700/70">
                      Son 60 gün içindeki vergi son tarihleri
                    </p>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-amber-50">
                {reminders.slice(0, 8).map((reminder: any) => {
                  const urgencyClass =
                    reminder.daysUntilDue <= 5
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : reminder.daysUntilDue <= 14
                        ? 'bg-amber-50 border-amber-200 text-amber-700'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700';
                  return (
                    <div
                      key={reminder.id}
                      className="flex items-center justify-between px-5 py-3 hover:bg-amber-50/30 transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {reminder.name}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${urgencyClass}`}
                          >
                            <CalendarDays className="w-3 h-3" />
                            {reminder.daysUntilDue <= 0
                              ? 'Gecikmiş!'
                              : `${reminder.daysUntilDue} gün`}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {new Date(reminder.dueDate).toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="ml-3 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-semibold transition shadow-sm flex items-center gap-1"
                        onClick={() => {
                          alert(
                            'Hatırlatma özelliği yakında aktif olacak. E-posta bültenimize abone olun!',
                          );
                        }}
                      >
                        <Bell className="w-3 h-3" />
                        Hatırlat
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <section className="mb-5">
          <div className="text-[12px] font-semibold text-slate-500 mb-2">
            {year} — Aya Göre Vergi Takvimi
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveMonth(null)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold border transition ${
                activeMonth == null
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'border-gray-200 text-slate-600 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200'
              }`}
            >
              Tüm Yıl
            </button>
            {MONTHS_TR.map((m, i) => (
              <button
                key={m}
                type="button"
                onClick={() => setActiveMonth(activeMonth === i + 1 ? null : i + 1)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold border transition ${
                  activeMonth === i + 1
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'border-gray-200 text-slate-600 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </section>

        <div className="mb-5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`tx-pill ${filter === f.key ? 'active' : ''}`}
              >
                {filter === f.key && <span className="pill-dot" />}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {upcoming.length > 0 && (
          <section className="mb-6">
            <div className="flex items-baseline justify-between gap-2 mb-3 px-1">
              <h2 className="text-[17px] font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-600" /> Sırada bekleyenler
              </h2>
              <span className="text-[12px] font-semibold text-slate-400">
                {upcoming.length} beyanname
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcoming.map((row, i) => (
                <UpcomingCard
                  key={`${row.beyanname.tax_type}-${row.date.toISOString()}-${i}`}
                  row={row}
                  onClick={() => setExpandedSlug(row.beyanname.slug)}
                />
              ))}
            </div>
          </section>
        )}

        {monthsToShow.map((m) => {
          const rows = (monthsWithRows.get(m) ?? []).filter(
            (r) => filter === 'all' || r.beyanname.period_filter === filter,
          );
          if (rows.length === 0) return null;
          return (
            <MonthSection
              key={m}
              monthNumber={m}
              year={year}
              rows={rows}
              expandedSlug={expandedSlug}
              onToggle={(slug) => setExpandedSlug(expandedSlug === slug ? null : slug)}
            />
          );
        })}

        {isLoading && (
          <div className="space-y-4 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && monthsToShow.length === 0 && (
          <Card className="mt-6">
            <CardContent className="py-12 text-center text-slate-500">
              <CalendarDays className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <div className="font-semibold">Bu filtreye uygun beyanname bulunamadı.</div>
              <div className="text-xs mt-1">Farklı bir yıl veya dönem filtresi deneyin.</div>
            </CardContent>
          </Card>
        )}

        <div className="mt-10 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-4">
          <div className="flex items-start gap-3">
            <Bell className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900">Bildirim almak ister misiniz?</h3>
              <p className="text-sm text-amber-700 mt-1">
                Vergi tarihlerini kaçırmamak için tarayıcı bildirimlerine izin verin. Size son 3 gün
                kala hatırlatma gönderelim.
              </p>
              <Link href="/bildirim-ayarlari">
                <Button variant="outline" size="sm" className="mt-2 bg-white gap-1.5">
                  <Bell className="h-3.5 w-3.5" />
                  Bildirim Ayarları
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  tone,
  icon,
  label,
  value,
  suffix,
}: {
  tone: 'sky' | 'rose' | 'emerald';
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix: string;
}) {
  const styles = {
    sky: 'border-sky-100/70 shadow-[0_6px_20px_-12px_rgba(2,132,199,0.18)]',
    rose: 'border-rose-200/70 ring-1 ring-rose-100 shadow-[0_6px_20px_-12px_rgba(244,63,94,0.18)]',
    emerald: 'border-emerald-100/70 shadow-[0_6px_20px_-12px_rgba(16,185,129,0.18)]',
  };
  const iconWrap = {
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };
  const numberColor = {
    sky: 'text-sky-700',
    rose: 'text-rose-600',
    emerald: 'text-emerald-600',
  };

  return (
    <div
      className={`bg-white rounded-2xl p-4 md:p-5 border flex items-center gap-4 ${styles[tone]}`}
    >
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconWrap[tone]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</div>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <span
            className={`text-[28px] font-extrabold tabular-nums leading-none ${numberColor[tone]}`}
          >
            {value}
          </span>
          <span className="text-[12px] text-slate-500">{suffix}</span>
        </div>
      </div>
    </div>
  );
}

function UpcomingCard({ row, onClick }: { row: DeadlineRow; onClick: () => void }) {
  const Icon = ICON_MAP[row.beyanname.icon] || Receipt;
  const tone = urgencyTone(row.daysFromNow);
  const isUrgent = row.daysFromNow <= 5;

  const containerClasses = isUrgent
    ? 'from-rose-50 border-rose-200/70 hover:border-rose-300'
    : row.daysFromNow <= 14
      ? 'from-amber-50 border-amber-200/70 hover:border-amber-300'
      : 'from-sky-50 border-sky-200/70 hover:border-sky-300';

  const dayColor = isUrgent
    ? 'text-rose-600'
    : row.daysFromNow <= 14
      ? 'text-amber-600'
      : 'text-sky-600';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group block bg-gradient-to-br ${containerClasses} to-white border-2 rounded-2xl p-4 transition shadow-sm hover:shadow-md text-left`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-14 h-14 rounded-xl bg-white shadow-sm border border-white flex flex-col items-center justify-center">
            <span className={`text-[22px] font-black leading-none tabular-nums ${dayColor}`}>
              {row.date.getDate()}
            </span>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              {MONTHS_TR_SHORT[row.date.getMonth()]}
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 flex items-center gap-1">
              <Icon className="w-3 h-3" style={{ color: row.beyanname.color }} />
              {row.beyanname.period_label}
            </div>
            <div className="text-[13.5px] font-bold text-slate-900 group-hover:text-sky-700 transition leading-snug line-clamp-2">
              {row.beyanname.display_name}
            </div>
          </div>
        </div>
        <span
          className={`shrink-0 inline-flex items-center text-[11px] font-extrabold ${tone.bg} ${tone.text} ${tone.border} px-2 py-1 rounded-md tabular-nums whitespace-nowrap border ${
            isUrgent ? 'shadow-sm ' + (tone.glow ?? '') : ''
          }`}
        >
          {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-white mr-1 animate-pulse" />}
          {row.daysFromNow}g
        </span>
      </div>
      <div className="mt-3 pt-3 border-t border-white/80 text-[11.5px] text-slate-500 flex items-center justify-between">
        <span>{formatShortDate(row.date)}</span>
        <span className={`font-semibold ${tone.text}`}>
          {row.daysFromNow === 0 ? 'Bugün!' : `${row.daysFromNow} gün kaldı`}
        </span>
      </div>
    </button>
  );
}

function MonthSection({
  monthNumber,
  year,
  rows,
  expandedSlug,
  onToggle,
}: {
  monthNumber: number;
  year: number;
  rows: DeadlineRow[];
  expandedSlug: string | null;
  onToggle: (slug: string) => void;
}) {
  const isCurrentMonth =
    monthNumber === new Date().getMonth() + 1 && year === new Date().getFullYear();

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition hover:shadow-[0_8px_24px_-12px_rgba(2,132,199,0.18)] mb-4">
      <header className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-sky-50/40 to-transparent">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-sky-600 text-white shadow-md shadow-sky-400/30">
            <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
              {MONTHS_TR_SHORT[monthNumber - 1]}
            </span>
            <span className="text-[14px] font-extrabold leading-none mt-0.5 tabular-nums">
              {rows[0]?.date.getFullYear() ?? year}
            </span>
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold text-slate-900 leading-tight flex items-center gap-1">
              {MONTHS_TR_FULL[monthNumber - 1]} {year}
              {isCurrentMonth && (
                <span className="ml-1 inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 uppercase tracking-wider align-middle bg-sky-100 px-1.5 py-0.5 rounded">
                  <span className="w-1 h-1 rounded-full bg-sky-600" /> Bu ay
                </span>
              )}
            </h2>
            <p className="text-[11.5px] text-slate-500 leading-tight mt-0.5 tabular-nums">
              {rows.length} bildirim
            </p>
          </div>
        </div>
      </header>

      <div className="divide-y divide-slate-50">
        {rows.map((row, idx) => (
          <DeadlineRowItem
            key={`${row.beyanname.tax_type}-${row.date.toISOString()}-${idx}`}
            row={row}
            isOpen={expandedSlug === row.beyanname.slug}
            onToggle={() => onToggle(row.beyanname.slug)}
          />
        ))}
      </div>
    </section>
  );
}

function DeadlineRowItem({
  row,
  isOpen,
  onToggle,
}: {
  row: DeadlineRow;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const { beyanname, date, daysFromNow } = row;
  const tone = urgencyTone(daysFromNow);
  const isUrgent = daysFromNow <= 5;
  const isPast = daysFromNow < 0;

  const dayNumClass = isPast ? 'text-slate-400' : isUrgent ? 'text-rose-600' : 'text-slate-900';
  const dayMonthClass = isPast ? 'text-slate-300' : isUrgent ? 'text-rose-500' : 'text-slate-400';

  return (
    <div className={isPast ? 'tx-fade-past' : ''}>
      <button
        type="button"
        onClick={onToggle}
        className="tx-row w-full flex items-center gap-4 px-5 py-3.5 text-left"
      >
        <div className="shrink-0 w-11 text-center">
          <div
            className={`text-[22px] font-extrabold leading-none tabular-nums tracking-tight tx-day-num ${dayNumClass}`}
          >
            {date.getDate()}
          </div>
          <div
            className={`text-[10px] font-bold uppercase tracking-wider mt-1 tx-day-month ${dayMonthClass}`}
          >
            {MONTHS_TR_SHORT[date.getMonth()]}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-[13.5px] font-semibold leading-snug text-slate-900 group-hover:text-sky-700 transition">
            {beyanname.display_name}
          </div>
          <div className="flex items-center gap-2 mt-1 text-[11px]">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: beyanname.color }} />
              {beyanname.period_label}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-400 truncate">{beyanname.description}</span>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span
            className={`inline-flex items-center text-[11px] font-semibold ${tone.bg} ${tone.text} ${tone.border} px-2.5 py-1 rounded-md tabular-nums border ${
              isUrgent ? 'shadow-sm ' + (tone.glow ?? '') : ''
            }`}
          >
            {isUrgent && (
              <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5 animate-pulse" />
            )}
            {isPast ? `${Math.abs(daysFromNow)} gün önce` : `${daysFromNow} gün`}
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {isOpen && (
        <BeyannameDetail beyanname={beyanname} currentOccurrence={date} onClose={onToggle} />
      )}
    </div>
  );
}

function BeyannameDetail({
  beyanname,
  currentOccurrence,
  onClose,
}: {
  beyanname: Beyanname;
  currentOccurrence: Date;
  onClose: () => void;
}) {
  const Icon = ICON_MAP[beyanname.icon] || Receipt;
  const occurrences = beyanname.occurrences
    .map((s) => new Date(s))
    .sort((a, b) => a.getTime() - b.getTime());

  return (
    <div className="bg-slate-50/60 border-t border-slate-100 px-5 py-5 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${beyanname.color}15`, color: beyanname.color }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              {beyanname.period_label} · {occurrences.length} dönem
            </div>
            <h3 className="text-[15px] font-extrabold text-slate-900 leading-tight">
              {beyanname.display_name}
            </h3>
            <p className="text-[12px] text-slate-500 mt-1">{beyanname.description}</p>
            {beyanname.notes && (
              <p className="text-[11.5px] text-slate-400 mt-1 italic">{beyanname.notes}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 shrink-0"
          aria-label="Kapat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-4">
        <MiniCalendar
          occurrences={occurrences}
          highlight={currentOccurrence}
          color={beyanname.color}
        />

        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <BellOff className="w-3 h-3" /> Tüm Son Tarihler
          </div>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {occurrences.map((d, i) => {
              const isHighlight = d.getTime() === currentOccurrence.getTime();
              const past = d.getTime() < new Date().getTime();
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 px-3 py-2 text-[12.5px] ${
                    isHighlight ? 'bg-sky-50/60' : ''
                  } ${past ? 'opacity-55' : ''}`}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: beyanname.color }}
                  />
                  <div className="font-semibold text-slate-700 tabular-nums">
                    {String(d.getDate()).padStart(2, '0')}.
                    {String(d.getMonth() + 1).padStart(2, '0')}.{d.getFullYear()}
                  </div>
                  <div className="text-slate-400 text-[11px] ml-auto">
                    {WEEKDAYS_TR[d.getDay() === 0 ? 6 : d.getDay() - 1]}
                  </div>
                  {isHighlight && (
                    <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded">
                      Şu an
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {beyanname.link && (
            <Link href={beyanname.link}>
              <Button variant="outline" size="sm" className="mt-3 gap-1.5 w-full">
                İlgili Hesaplayıcı <ExternalLink className="w-3 h-3" />
              </Button>
            </Link>
          )}

          <TaxCalendarReminderButton
            taxType={beyanname.slug}
            displayName={beyanname.display_name}
            color={beyanname.color}
          />
        </div>
      </div>
    </div>
  );
}

function MiniCalendar({
  occurrences,
  highlight,
  color,
}: {
  occurrences: Date[];
  highlight: Date;
  color: string;
}) {
  const year = highlight.getFullYear();
  const month = highlight.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();

  const occSet = new Set(occurrences.map((d) => d.getDate()));
  const today = new Date();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3">
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
        {MONTHS_TR_FULL[month]} {year}
      </div>
      <div className="grid grid-cols-7 gap-1 text-[10px] text-slate-400 font-semibold mb-1">
        {WEEKDAYS_TR.map((d) => (
          <div key={d} className="text-center">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d == null) return <div key={i} className="h-7" />;
          const isOcc = occSet.has(d);
          const isToday =
            today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
          const isPast =
            new Date(year, month, d) <
            new Date(today.getFullYear(), today.getMonth(), today.getDate());

          return (
            <div
              key={i}
              className={`h-7 flex items-center justify-center rounded-md text-[11px] font-semibold tabular-nums ${
                isOcc
                  ? isPast
                    ? 'text-slate-400'
                    : isToday
                      ? 'text-white'
                      : 'text-white'
                  : 'text-slate-400'
              }`}
              style={{
                background: isOcc ? (isToday ? '#ef4444' : isPast ? '#e2e8f0' : color) : undefined,
                opacity: isOcc && isPast ? 0.6 : 1,
              }}
            >
              {d}
            </div>
          );
        })}
      </div>
    </div>
  );
}
