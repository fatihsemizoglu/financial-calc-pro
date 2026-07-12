import { useMemo, type ReactNode } from 'react';
import { VirtualScroll } from './VirtualScroll';
import { PaginationControls } from '@/pages/admin/dashboard/PaginationControls';

export interface PaginatedTableContentProps<TItem> {
  /** All items (e.g. from a query) */
  items: TItem[];
  /** Current page (1-indexed) */
  currentPage: number;
  /** Items per page */
  pageSize: number;
  /** Total number of pages */
  totalPages: number;
  /** Page change handler */
  onPageChange: (page: number) => void;
  /** Render function for each item */
  renderItem: (item: TItem, index: number) => ReactNode;
  /** Convert TItem to VirtualScrollItem */
  toVirtualItem: (item: TItem, index: number) => { id: string; data: unknown };
  /** Item height for VirtualScroll */
  itemHeight?: number;
  /** Container height for VirtualScroll */
  containerHeight?: number;
  /** Threshold to enable virtual scroll (disable below this) */
  virtualScrollThreshold?: number;
  /** Show pagination when totalPages > 1 */
  showPagination?: boolean;
  /** Additional className for VirtualScroll */
  className?: string;
  /** Empty state */
  emptyState?: ReactNode;
  /** Loading state */
  isLoading?: boolean;
  /** Loading placeholder */
  loadingState?: ReactNode;
}

/**
 * PaginatedTableContent
 *
 * Hybrid wrapper that combines server-side pagination (PaginationControls)
 * with client-side virtual scroll (VirtualScroll) for long single pages.
 *
 * - When the current page's items are <= `virtualScrollThreshold` (default 50),
 *   it renders the items directly (no virtual scroll overhead).
 * - When the current page's items exceed the threshold, it wraps them in
 *   <VirtualScroll> for efficient rendering of large lists.
 * - Pagination controls are always shown when totalPages > 1.
 */
export function PaginatedTableContent<TItem>({
  items,
  currentPage,
  pageSize,
  totalPages,
  onPageChange,
  renderItem,
  toVirtualItem,
  itemHeight = 80,
  containerHeight = 500,
  virtualScrollThreshold = 50,
  showPagination = true,
  className = '',
  emptyState,
  isLoading = false,
  loadingState,
}: PaginatedTableContentProps<TItem>) {
  const virtualItems = useMemo(
    () => items.map((item, index) => toVirtualItem(item, index)),
    [items, toVirtualItem],
  );

  const useVirtual = items.length > virtualScrollThreshold;
  const startIndex = (currentPage - 1) * pageSize;

  return (
    <div className="space-y-2">
      {useVirtual ? (
        <VirtualScroll
          items={virtualItems}
          itemHeight={itemHeight}
          containerHeight={containerHeight}
          renderItem={(item, index) => {
            const realIndex = startIndex + index;
            return renderItem(items[index] as TItem, realIndex);
          }}
          className={className}
          emptyState={emptyState}
          loadingState={loadingState}
          isLoading={isLoading}
        />
      ) : items.length === 0 && !isLoading ? (
        <>{emptyState}</>
      ) : (
        <div className={className}>
          {items.map((item, index) => {
            const realIndex = startIndex + index;
            return <div key={(item as any).id ?? index}>{renderItem(item, realIndex)}</div>;
          })}
        </div>
      )}

      {showPagination && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
