import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Fragment } from 'react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center space-x-2 text-sm ${className}`}
    >
      <ol className="flex items-center space-x-2" role="list">
        {/* Home icon */}
        <li>
          <Link href="/">
            <a
              className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
              aria-label="Ana Sayfa"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </a>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isCurrent = item.current || isLast;

          return (
            <Fragment key={index}>
              {/* Separator */}
              <li aria-hidden="true">
                <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-600" />
              </li>

              {/* Breadcrumb item */}
              <li>
                {item.href && !isCurrent ? (
                  <Link href={item.href}>
                    <a
                      className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors hover:underline"
                    >
                      {item.label}
                    </a>
                  </Link>
                ) : (
                  <span
                    className={`${
                      isCurrent
                        ? 'text-slate-900 dark:text-slate-100 font-medium'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                    aria-current={isCurrent ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

// Utility function to generate breadcrumbs from URL
export function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  
  return segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
    
    return {
      label,
      href,
      current: index === segments.length - 1,
    };
  });
}

// Example usage component
export function DynamicBreadcrumbs({ className }: { className?: string }) {
  const [location] = useLocation();
  const breadcrumbs = generateBreadcrumbs(location);
  
  if (breadcrumbs.length === 0) {
    return null;
  }
  
  return <Breadcrumbs items={breadcrumbs} className={className} />;
}
