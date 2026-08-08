import { Suspense } from 'react';
import Spline from '@splinetool/react-spline';

interface SplineSceneProps {
  scene: string;
  className?: string;
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  return (
    <div className={className}>
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-transparent">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-sky-400" />
          </div>
        }
      >
        <Spline scene={scene} />
      </Suspense>
    </div>
  );
}
