import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, Percent, Calendar, Wallet } from 'lucide-react';

const tabs = [
  { label: 'Investment ROI', icon: TrendingUp },
  { label: 'Mortgage', icon: Wallet },
  { label: 'Compound', icon: DollarSign },
  { label: 'Retirement', icon: Calendar },
];

export default function CalculatorMockup() {
  const [active, setActive] = useState(0);
  const [principal, setPrincipal] = useState(25000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(10);

  // Animated counter
  const [displayValue, setDisplayValue] = useState(0);
  const finalValue = principal * Math.pow(1 + rate / 100, years) - principal * 1; // total interest
  const totalValue = principal + finalValue;

  useEffect(() => {
    const start = displayValue;
    const end = totalValue;
    const duration = 700;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayValue(start + (end - start) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalValue]);

  return (
    <div className="relative rounded-[1.75rem] border border-white/10 bg-ink-950/80 p-1.5 shadow-[0_30px_120px_-20px_rgba(91,108,255,0.4)] backdrop-blur-xl sm:rounded-[2rem] sm:p-2">
      <div className="absolute inset-0 -z-10 rounded-[2rem] bg-gradient-to-br from-aurora-500/20 to-mint-500/10 blur-2xl" />

      {/* Window header */}
      <div className="flex items-center justify-between rounded-t-2xl border-b border-white/5 bg-white/[0.02] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        </div>
        <div className="hidden text-xs text-ink-400 sm:block">app.financalcpro.com</div>
        <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Live
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[1fr_1.4fr] sm:gap-6 sm:p-6">
        {/* Tabs + inputs */}
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {tabs.map((t, i) => {
              const Icon = t.icon;
              const isActive = active === i;
              return (
                <button
                  key={t.label}
                  onClick={() => setActive(i)}
                  className={`relative flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                    isActive
                      ? 'border-aurora-500/40 bg-aurora-500/10 text-white'
                      : 'border-white/5 bg-white/[0.02] text-ink-300 hover:border-white/10 hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${isActive ? 'text-aurora-300' : 'text-ink-400'}`}
                  />
                  {t.label}
                  {isActive && (
                    <motion.span
                      layoutId="active-pill"
                      className="absolute inset-0 -z-10 rounded-xl bg-aurora-500/10"
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-3 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-ink-400">Initial investment</span>
                <span className="font-mono text-white">${principal.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={200000}
                step={500}
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value))}
                className="w-full accent-aurora-500"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-ink-400">Annual return</span>
                <span className="font-mono text-white">{rate}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-mint-500"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-ink-400">Years</span>
                <span className="font-mono text-white">{years}y</span>
              </div>
              <input
                type="range"
                min={1}
                max={40}
                step={1}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-aurora-400"
              />
            </div>
          </div>
        </div>

        {/* Results + chart */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-aurora-500/10 via-transparent to-mint-500/5 p-5">
            <div className="text-xs text-ink-400">Future value</div>
            <div className="mt-1 flex items-baseline gap-2">
              <div className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                ${Math.round(displayValue).toLocaleString()}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-mint-500/15 px-2 py-0.5 text-xs font-medium text-mint-400">
                <TrendingUp className="h-3 w-3" />+
                {(((totalValue - principal) / principal) * 100).toFixed(0)}%
              </div>
            </div>
            <div className="mt-1 text-xs text-ink-400">
              Interest earned:{' '}
              <span className="text-aurora-300">
                ${Math.round(totalValue - principal).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Chart */}
          <div className="relative h-44 rounded-2xl border border-white/5 bg-white/[0.02] p-4 sm:h-52">
            <div className="mb-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-ink-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-aurora-500" />
                  Principal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-mint-400" />
                  Growth
                </span>
              </div>
              <span className="text-ink-500">Compound</span>
            </div>
            <CompoundChart rate={rate} years={years} principal={principal} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                l: 'Monthly',
                v: `$${Math.round((totalValue - principal) / (years * 12)).toLocaleString()}`,
              },
              { l: 'Effective', v: `${rate.toFixed(1)}%` },
              { l: 'Maturity', v: `${years}y` },
            ].map((m) => (
              <div key={m.l} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="text-[10px] uppercase tracking-wider text-ink-400">{m.l}</div>
                <div className="mt-1 flex items-center gap-1 text-sm font-semibold text-white">
                  <Percent className="h-3 w-3 text-aurora-400" />
                  {m.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CompoundChart({
  rate,
  years,
  principal,
}: {
  rate: number;
  years: number;
  principal: number;
}) {
  const points: { x: number; total: number }[] = [];
  for (let y = 0; y <= years; y++) {
    const total = principal * Math.pow(1 + rate / 100, y);
    points.push({ x: y, total });
  }
  const max = Math.max(...points.map((p) => p.total));
  const w = 100;
  const h = 100;
  const principalLine = points
    .map((_, i) => `${(i / (points.length - 1)) * w},${h - (principal / max) * h}`)
    .join(' ');
  const growthLine = points
    .map((p, i) => `${(i / (points.length - 1)) * w},${h - (p.total / max) * h}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="growthGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#4adea7" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#4adea7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lineGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#5b6cff" />
          <stop offset="100%" stopColor="#4adea7" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1="0"
          x2={w}
          y1={h * g}
          y2={h * g}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="0.3"
        />
      ))}

      {/* Principal baseline */}
      <polyline
        points={principalLine}
        fill="none"
        stroke="#5b6cff"
        strokeOpacity="0.4"
        strokeWidth="0.6"
        strokeDasharray="1.5 1.5"
      />

      {/* Growth area */}
      <motion.polygon
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        points={`0,${h} ${growthLine} ${w},${h}`}
        fill="url(#growthGrad)"
      />

      {/* Growth line */}
      <motion.polyline
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        points={growthLine}
        fill="none"
        stroke="url(#lineGrad)"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* End dot */}
      <motion.circle
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.2, type: 'spring', stiffness: 200 }}
        cx={w}
        cy={h - (points[points.length - 1].total / max) * h}
        r="1.4"
        fill="#4adea7"
        stroke="#06081c"
        strokeWidth="0.5"
      >
        <animate attributeName="r" values="1.4;2.2;1.4" dur="2s" repeatCount="indefinite" />
      </motion.circle>
    </svg>
  );
}
