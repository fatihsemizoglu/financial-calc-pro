import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Zap, Database, Activity } from 'lucide-react';

interface VirtualScrollItem {
  id: string;
  height?: number;
  data: any;
}

interface VirtualScrollProps {
  items: VirtualScrollItem[];
  itemHeight?: number;
  containerHeight?: number;
  renderItem: (item: VirtualScrollItem, index: number) => React.ReactNode;
  overscan?: number;
  onScroll?: (scrollTop: number) => void;
  className?: string;
  emptyState?: React.ReactNode;
  loadingState?: React.ReactNode;
  isLoading?: boolean;
}

export function VirtualScroll({
  items,
  itemHeight = 80,
  containerHeight = 400,
  renderItem,
  overscan = 5,
  onScroll,
  className = '',
  emptyState,
  loadingState,
  isLoading = false,
}: VirtualScrollProps) {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollElementRef = useRef<HTMLDivElement>(null);

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight),
      items.length - 1,
    );

    return {
      start: Math.max(0, startIndex - overscan),
      end: Math.min(items.length - 1, endIndex + overscan),
    };
  }, [scrollTop, itemHeight, containerHeight, items.length, overscan]);

  // Get visible items
  const visibleItems = useMemo(() => {
    return items.slice(visibleRange.start, visibleRange.end + 1);
  }, [items, visibleRange]);

  // Handle scroll
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const newScrollTop = e.currentTarget.scrollTop;
      setScrollTop(newScrollTop);
      onScroll?.(newScrollTop);
    },
    [onScroll],
  );

  // Total height calculation
  const totalHeight = items.length * itemHeight;
  const offsetY = visibleRange.start * itemHeight;

  // Performance metrics
  const [metrics, setMetrics] = useState({
    renderedItems: 0,
    totalItems: 0,
    performance: 0,
  });

  useEffect(() => {
    const rendered = visibleRange.end - visibleRange.start + 1;
    const performance = Math.round((rendered / items.length) * 100);

    setMetrics({
      renderedItems: rendered,
      totalItems: items.length,
      performance: performance || 0,
    });
  }, [visibleRange, items.length]);

  if (isLoading) {
    return (
      <div className={`relative ${className}`} style={{ height: containerHeight }}>
        {loadingState || (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-purple-50">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 mx-auto mb-4"
              >
                <Database className="w-12 h-12 text-blue-500" />
              </motion.div>
              <p className="text-sm text-gray-600">Veriler yükleniyor...</p>
              <div className="flex items-center justify-center gap-2 text-xs text-blue-600 mt-2">
                <Zap className="w-3 h-3" />
                Virtual Scrolling Hazır
              </div>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`relative ${className}`} style={{ height: containerHeight }}>
        {emptyState || (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center text-gray-500">
              <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Gösterilecek öğe yok</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Performance Indicator */}
      <div className="absolute top-2 right-2 z-10 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 border shadow-sm">
        <div className="flex items-center gap-2 text-xs">
          <Activity className="w-3 h-3 text-green-500" />
          <span className="text-green-600 font-medium">
            {metrics.renderedItems}/{metrics.totalItems}
          </span>
          <span className="text-gray-500">({100 - metrics.performance}% tasarruf)</span>
        </div>
      </div>

      {/* Virtual Scroll Container */}
      <div
        ref={scrollElementRef}
        className="overflow-auto border rounded-lg bg-white"
        style={{ height: containerHeight }}
        onScroll={handleScroll}
      >
        {/* Total height spacer */}
        <div style={{ height: totalHeight, position: 'relative' }}>
          {/* Visible items container */}
          <div
            style={{
              transform: `translateY(${offsetY}px)`,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
            }}
          >
            {visibleItems.map((item, index) => {
              const actualIndex = visibleRange.start + index;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.02 }}
                  style={{
                    height: itemHeight,
                    position: 'relative',
                  }}
                  className="border-b border-gray-100 last:border-0"
                >
                  {renderItem(item, actualIndex)}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Specialized Virtual List for different data types
export function VirtualCalculationList({
  calculations,
  onEdit,
  onDelete,
  className = '',
  isLoading = false,
}: {
  calculations: any[];
  onEdit?: (calculation: any) => void;
  onDelete?: (id: string) => void;
  className?: string;
  isLoading?: boolean;
}) {
  const items = useMemo(
    () =>
      calculations.map((calc) => ({
        id: calc.id,
        data: calc,
        height: 100,
      })),
    [calculations],
  );

  const renderCalculation = useCallback(
    (item: VirtualScrollItem) => {
      const calculation = item.data;

      return (
        <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div>
              <h3 className="font-semibold text-gray-800">{calculation.title}</h3>
              <p className="text-sm text-gray-600">{calculation.slug}</p>
              {calculation.featured && (
                <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full mt-1">
                  Öne Çıkan
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(calculation)}
                className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
              >
                Düzenle
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(calculation.id)}
                className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
              >
                Sil
              </button>
            )}
          </div>
        </div>
      );
    },
    [onEdit, onDelete],
  );

  return (
    <VirtualScroll
      items={items}
      itemHeight={100}
      containerHeight={500}
      renderItem={renderCalculation}
      className={className}
      isLoading={isLoading}
      emptyState={
        <div className="flex items-center justify-center h-full bg-gray-50">
          <div className="text-center text-gray-500">
            <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Henüz hesaplama eklenmemiş</p>
          </div>
        </div>
      }
    />
  );
}

// Hook for infinite loading with virtual scroll
export function useVirtualInfiniteScroll<T>({
  queryKey,
  pageSize = 50,
  itemHeight = 80,
}: {
  queryKey: string;
  pageSize?: number;
  itemHeight?: number;
}) {
  const [page, setPage] = useState(1);
  const [allItems, setAllItems] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);

    try {
      const response = await fetch(`${queryKey}?page=${page}&limit=${pageSize}`);
      const newItems = await response.json();

      if (newItems.length < pageSize) {
        setHasMore(false);
      }

      setAllItems((prev) => [...prev, ...newItems]);
      setPage((prev) => prev + 1);
    } catch (error) {
      console.error('Load more error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, queryKey, isLoading, hasMore]);

  const handleScroll = useCallback(
    (scrollTop: number) => {
      // Load more when near bottom
      const threshold = itemHeight * 10; // 10 items before end
      const totalHeight = allItems.length * itemHeight;
      const containerHeight = 500; // Default container height

      if (scrollTop + containerHeight > totalHeight - threshold) {
        loadMore();
      }
    },
    [allItems.length, itemHeight, loadMore],
  );

  // Initial load
  useEffect(() => {
    loadMore();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    items: allItems,
    isLoading,
    hasMore,
    loadMore,
    handleScroll,
    reset: () => {
      setPage(1);
      setAllItems([]);
      setHasMore(true);
    },
  };
}
