import { ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useIsMobile } from '@/hooks/use-mobile';

interface PullToRefreshWrapperProps {
  onRefresh: () => Promise<void> | void;
  children: ReactNode;
}

export function PullToRefreshWrapper({ onRefresh, children }: PullToRefreshWrapperProps) {
  const isMobile = useIsMobile();
  const { containerRef, indicatorRef, contentRef, isRefreshing, pullProgress } = usePullToRefresh({
    onRefresh,
    threshold: 80,
  });

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        ref={indicatorRef}
        style={{
          position: 'absolute',
          top: -40,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10,
          willChange: 'transform',
        }}
      >
        <motion.div
          animate={{
            rotate: isRefreshing ? 360 : pullProgress * 180,
            scale: pullProgress,
          }}
          transition={{
            rotate: { duration: isRefreshing ? 1 : 0, ease: 'linear' },
            scale: { duration: 0.2 },
          }}
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: '#8b5cf6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <RefreshCw className="h-5 w-5 text-white" />
        </motion.div>
      </div>

      <div ref={contentRef} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  );
}
