import { Landmark, ArrowUpRight, Info } from 'lucide-react';
import { useBankOffers } from '@/lib/apiQueries';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * BankRateComparison — hesaplama sonuçlarının altında gösterilen güncel banka
 * oranları tablosu. Affiliate linkli teklifler gelir modelinin temelini
 * oluşturur (kredi/mevduat ürünlerinde yönlendirme komisyonu).
 */

const PRODUCT_LABELS: Record<string, string> = {
  ihtiyac: 'İhtiyaç Kredisi',
  konut: 'Konut Kredisi',
  tasit: 'Taşıt Kredisi',
  mevduat: 'Mevduat Faizi',
};

function isRelevantSlug(slug: string): string | null {
  const s = slug.toLowerCase();
  if (/konut|ev-kredisi/.test(s)) return 'konut';
  if (/tasit|arac-|araç/.test(s)) return 'tasit';
  if (/mevduat|vadeli|birikim|faiz-getirisi/.test(s)) return 'mevduat';
  if (/kredi|finansman|faiz/.test(s)) return 'ihtiyac';
  return null;
}

export function BankRateComparison({ slug }: { slug: string }) {
  const product = isRelevantSlug(slug);
  if (!product) return null;
  return <BankOffersTable product={product} />;
}

function BankOffersTable({ product }: { product: string }) {
  // Hook must run unconditionally — render nothing until relevance confirmed.
  const { data, isLoading } = useBankOffers(product);

  if (!isLoading && (!data || data.offers.length === 0)) return null;

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-slate-100">
        <Landmark className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-semibold text-slate-900">
          Güncel {PRODUCT_LABELS[product] ?? 'Kredi'} Oranları
        </span>
      </div>

      {isLoading ? (
        <div className="p-4 space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {(data?.offers ?? []).slice(0, 5).map((offer) => (
              <a
                key={offer.id}
                href={offer.affiliateUrl ?? undefined}
                target={offer.affiliateUrl ? '_blank' : undefined}
                rel={offer.affiliateUrl ? 'nofollow sponsored noopener noreferrer' : undefined}
                className={`flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors ${
                  offer.affiliateUrl ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {offer.bankName}
                    </span>
                    {offer.note && (
                      <span className="hidden sm:inline-flex text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5 truncate max-w-[180px]">
                        {offer.note}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">
                    {offer.maxTermMonths
                      ? `Azami ${offer.maxTermMonths} ay vade`
                      : (PRODUCT_LABELS[product] ?? '')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0 ml-3">
                  <span className="text-lg font-bold text-blue-700 tabular-nums">
                    %
                    {offer.interestRate.toLocaleString('tr-TR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  {offer.affiliateUrl && <ArrowUpRight className="h-4 w-4 text-slate-400" />}
                </div>
              </a>
            ))}
          </div>
          <div className="flex items-start gap-1.5 px-4 py-2.5 bg-slate-50/70 border-t border-slate-100">
            <Info className="h-3 w-3 text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Oranlar bilgilendirme amaçlıdır; bankaların kendi siteleriyle teyit ediniz. Başvuru
              bağlantıları iş ortaklarımızı yönlendirebilir.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
