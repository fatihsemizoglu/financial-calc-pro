export function CalculatorCardSkeleton() {
  return (
    <div className="glass-medium rounded-2xl p-6 animate-pulse">
      {/* Icon skeleton */}
      <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl mb-4" />
      
      {/* Badge skeleton */}
      <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded-full mb-3" />
      
      {/* Title skeleton */}
      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3" />
      
      {/* Description skeletons */}
      <div className="space-y-2 mb-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
      </div>
      
      {/* Arrow indicator skeleton */}
      <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
    </div>
  );
}

export function BlogCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-lg animate-pulse">
      {/* Image skeleton */}
      <div className="h-48 bg-slate-200 dark:bg-slate-700" />
      
      <div className="p-6">
        {/* Badge skeleton */}
        <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded-full mb-3" />
        
        {/* Title skeleton */}
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-full mb-3" />
        
        {/* Excerpt skeletons */}
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/5" />
        </div>
        
        {/* Meta skeleton */}
        <div className="flex items-center gap-4">
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
      {/* Header */}
      <div className="bg-slate-100 dark:bg-slate-800 p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-slate-200 dark:divide-slate-700">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {Array.from({ length: cols }).map((_, colIdx) => (
                <div key={colIdx} className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header skeleton */}
      <div className="space-y-4">
        <div className="h-10 w-64 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <div className="h-6 w-96 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
      </div>
      
      {/* Content skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <CalculatorCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      ))}
      <div className="h-10 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
    </div>
  );
}
