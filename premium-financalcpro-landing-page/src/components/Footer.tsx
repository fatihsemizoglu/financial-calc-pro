import { Sparkles, MessageCircle, Code2, Briefcase, Play } from 'lucide-react';

const cols = [
  {
    title: 'Product',
    links: ['Features', 'Calculators', 'Pricing', 'Changelog', 'Roadmap'],
  },
  {
    title: 'Company',
    links: ['About', 'Customers', 'Careers', 'Press', 'Contact'],
  },
  {
    title: 'Resources',
    links: ['Blog', 'Help center', 'Webinars', 'API docs', 'Community'],
  },
  {
    title: 'Legal',
    links: ['Privacy', 'Terms', 'Security', 'DPA', 'Cookies'],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-ink-950">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <a href="#" className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-aurora-500 to-mint-500 shadow-lg shadow-aurora-500/30">
                <Sparkles className="h-4 w-4 text-white" strokeWidth={2.5} />
                <span className="absolute inset-0 rounded-lg ring-1 ring-inset ring-white/20" />
              </div>
              <span className="text-base font-semibold tracking-tight text-white">
                Financalc<span className="text-aurora-400">Pro</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
              The financial calculator suite built for the way modern money moves. Trusted by
              180,000+ investors worldwide.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {[
                { Icon: MessageCircle, label: 'Twitter' },
                { Icon: Code2, label: 'GitHub' },
                { Icon: Briefcase, label: 'LinkedIn' },
                { Icon: Play, label: 'YouTube' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="group flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-ink-300 transition-all hover:border-aurora-500/40 hover:bg-aurora-500/10 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-white">{c.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-sm text-ink-400 transition-colors hover:text-white">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="divider-glow my-10" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} FinancalcPro, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-ink-500">
            <a href="#" className="transition-colors hover:text-white">
              Privacy
            </a>
            <a href="#" className="transition-colors hover:text-white">
              Terms
            </a>
            <a href="#" className="transition-colors hover:text-white">
              Cookies
            </a>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-400" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
