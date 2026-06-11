import { useEffect, useRef, useState } from 'react';

interface LazyMountProps {
  children: React.ReactNode;
  /** Distance from viewport (in px) to start mounting before visible. */
  rootMargin?: string;
  /** Fallback height (px) to reserve to prevent CLS while waiting. */
  minHeight?: number;
  className?: string;
}

/**
 * Defers mounting of children until they enter (or approach) the viewport.
 * Reserves `minHeight` until mounted to prevent CLS.
 */
export function LazyMount({
  children,
  rootMargin = '300px',
  minHeight = 200,
  className = '',
}: LazyMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldMount(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, shouldMount]);

  return (
    <div
      ref={ref}
      className={className}
      style={shouldMount ? undefined : { minHeight }}
    >
      {shouldMount ? children : null}
    </div>
  );
}
