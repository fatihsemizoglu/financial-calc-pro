import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Loader2, 
  Download, 
  Settings, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Zap,
  AlertTriangle,
  Pause,
  Play
} from 'lucide-react';
import { UpdateProgress as UpdateProgressType, updateManager } from '../lib/update-notifications';
import { cn } from '@/lib/utils';

interface UpdateProgressProps {
  updateId: string;
  className?: string;
  showHeader?: boolean;
  interactive?: boolean;
  compact?: boolean;
  onComplete?: () => void;
  onError?: () => void;
}

export function UpdateProgress({
  updateId,
  className,
  showHeader = true,
  interactive = false,
  compact = false,
  onComplete,
  onError
}: UpdateProgressProps) {
  const [progress, setProgress] = useState<UpdateProgressType | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [canRollback, setCanRollback] = useState(false);

  useEffect(() => {
    // Register progress callback
    const handleProgress = (progressData: UpdateProgressType) => {
      if (progressData.updateId === updateId) {
        setProgress(progressData);
        
        if (progressData.canRollback !== undefined) {
          setCanRollback(progressData.canRollback);
        }

        // Handle completion and error states
        if (progressData.phase === 'completed' && onComplete) {
          setTimeout(onComplete, 2000); // Delay completion callback
        } else if (progressData.phase === 'failed' && onError) {
          onError();
        }
      }
    };

    updateManager.registerProgressCallback(updateId, handleProgress);

    return () => {
      updateManager.unregisterProgressCallback(updateId, handleProgress);
    };
  }, [updateId, onComplete, onError]);

  const getPhaseIcon = (phase: UpdateProgressType['phase']) => {
    switch (phase) {
      case 'initializing':
        return <Settings className="h-4 w-4 animate-spin" />;
      case 'downloading':
        return <Download className="h-4 w-4 animate-bounce" />;
      case 'applying':
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'verifying':
        return <Zap className="h-4 w-4 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getPhaseLabel = (phase: UpdateProgressType['phase']) => {
    switch (phase) {
      case 'initializing':
        return 'Initializing';
      case 'downloading':
        return 'Downloading';
      case 'applying':
        return 'Applying Changes';
      case 'verifying':
        return 'Verifying';
      case 'completed':
        return 'Completed';
      case 'failed':
        return 'Failed';
      default:
        return 'Processing';
    }
  };

  const getPhaseColor = (phase: UpdateProgressType['phase']) => {
    switch (phase) {
      case 'initializing':
        return 'text-blue-600';
      case 'downloading':
        return 'text-orange-600';
      case 'applying':
        return 'text-purple-600';
      case 'verifying':
        return 'text-yellow-600';
      case 'completed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
    // In a real implementation, this would pause the update process
  };

  const handleRollback = async () => {
    try {
      // In a real implementation, this would trigger a rollback
      console.log(`Rolling back update ${updateId}`);
      // Simulate rollback process
      setProgress(prev => prev ? {
        ...prev,
        phase: 'verifying',
        message: 'Rolling back changes...',
        progress: 50
      } : null);
      
      setTimeout(() => {
        setProgress(prev => prev ? {
          ...prev,
          phase: 'completed',
          message: 'Rollback completed successfully',
          progress: 100
        } : null);
      }, 2000);
    } catch (error) {
      console.error('Rollback failed:', error);
      setProgress(prev => prev ? {
        ...prev,
        phase: 'failed',
        message: 'Rollback failed'
      } : null);
    }
  };

  if (!progress) {
    return (
      <div className={cn("flex items-center justify-center p-4", className)}>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Waiting for update progress...
        </div>
      </div>
    );
  }

  return (
    <Card className={cn(
      "transition-all duration-300",
      compact && "p-3",
      className
    )}>
      {showHeader && (
        <CardHeader className={cn("pb-3", compact && "pb-2")}>
          <div className="flex items-center justify-between">
            <CardTitle className={cn(
              "flex items-center gap-2",
              compact ? "text-sm" : "text-base"
            )}>
              {getPhaseIcon(progress.phase)}
              <span className={getPhaseColor(progress.phase)}>
                {getPhaseLabel(progress.phase)}
              </span>
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn(
                "text-xs",
                progress.phase === 'completed' && "bg-green-100 text-green-800 border-green-200",
                progress.phase === 'failed' && "bg-red-100 text-red-800 border-red-200",
                (progress.phase === 'initializing' || progress.phase === 'downloading' || 
                 progress.phase === 'applying' || progress.phase === 'verifying') && 
                 "bg-blue-100 text-blue-800 border-blue-200"
              )}>
                {progress.progress}%
              </Badge>
              
              {interactive && progress.phase !== 'completed' && progress.phase !== 'failed' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePause}
                  className="h-8 w-8 p-0"
                >
                  {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      )}
      
      <CardContent className={cn(compact ? "pt-0" : "pt-0")}>
        {/* Progress Bar */}
        <div className="space-y-3">
          <Progress 
            value={progress.progress} 
            className={cn(
              "h-2",
              progress.phase === 'failed' && "bg-red-100",
              progress.phase === 'completed' && "bg-green-100"
            )}
          />
          
          {/* Progress Message */}
          <div className="flex items-center gap-2">
            {getPhaseIcon(progress.phase)}
            <span className={cn(
              "text-sm",
              getPhaseColor(progress.phase)
            )}>
              {progress.message}
            </span>
          </div>
          
          {/* Estimated Time */}
          {progress.estimatedTime && progress.phase !== 'completed' && progress.phase !== 'failed' && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Estimated time remaining: {Math.ceil(progress.estimatedTime / 1000)}s
              </span>
            </div>
          )}
          
          {/* Additional Details */}
          {!compact && (
            <div className="space-y-2 text-xs text-muted-foreground">
              <div>Update ID: {progress.updateId}</div>
              <div>Started: {new Date().toLocaleTimeString()}</div>
            </div>
          )}
        </div>
        
        {/* Error State */}
        {progress.phase === 'failed' && (
          <Alert variant="destructive" className="mt-3">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <div className="font-medium mb-1">Update Failed</div>
              <div>{progress.message}</div>
              {canRollback && (
                <div className="mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRollback}
                    className="text-red-600 border-red-300 hover:bg-red-50"
                  >
                    Rollback Changes
                  </Button>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}
        
        {/* Success State */}
        {progress.phase === 'completed' && (
          <Alert className="mt-3 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-sm text-green-800">
              <div className="font-medium mb-1">Update Complete</div>
              <div>{progress.message}</div>
              <div className="mt-1 text-xs">
                All changes have been successfully applied.
              </div>
            </AlertDescription>
          </Alert>
        )}
        
        {/* Interactive Controls */}
        {interactive && (
          <div className="flex gap-2 mt-3">
            {progress.phase !== 'completed' && progress.phase !== 'failed' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePause}
                  className="flex items-center gap-1"
                >
                  {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  {isPaused ? 'Resume' : 'Pause'}
                </Button>
                
                {canRollback && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRollback}
                    className="text-red-600 border-red-300 hover:bg-red-50"
                  >
                    Rollback
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UpdateProgress;