import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertTriangle,
  Info,
  CheckCircle,
  Clock,
  Shield,
  Download,
  XCircle,
  ArrowRight,
  Loader2,
  Zap,
} from 'lucide-react';
import { UpdateNotification, UpdateProgress, updateManager } from '../lib/update-notifications';
import { cn } from '@/lib/utils';

interface UpdateModalProps {
  update: UpdateNotification | null;
  isOpen: boolean;
  onClose: () => void;
  onAction?: (action: string) => void;
}

export function UpdateModal({ update, isOpen, onClose, onAction }: UpdateModalProps) {
  const [progress, setProgress] = useState<UpdateProgress | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!update || !isOpen) {
      setProgress(null);
      setIsUpdating(false);
      setHasError(false);
      return;
    }

    // Register progress callback
    const handleProgress = (progressData: UpdateProgress) => {
      setProgress(progressData);
      if (progressData.phase === 'completed') {
        setIsUpdating(false);
        setTimeout(() => {
          onClose();
          onAction?.('completed');
        }, 2000);
      } else if (progressData.phase === 'failed') {
        setIsUpdating(false);
        setHasError(true);
      }
    };

    updateManager.registerProgressCallback(update.id, handleProgress);

    return () => {
      updateManager.unregisterProgressCallback(update.id, handleProgress);
    };
  }, [update, isOpen, onClose, onAction]);

  const handleAction = async (action: string) => {
    if (!update) return;

    setIsUpdating(true);
    setHasError(false);

    switch (action) {
      case 'update_now':
        try {
          await updateManager.executeUpdate(update.id, 'immediate');
          onAction?.('update_now');
        } catch (error) {
          console.error('Update failed:', error);
          setIsUpdating(false);
          setHasError(true);
        }
        break;
      
      case 'update_later':
        updateManager.dismissUpdate(update.id);
        onAction?.('update_later');
        onClose();
        break;
      
      case 'dismiss':
        updateManager.dismissUpdate(update.id);
        onAction?.('dismiss');
        onClose();
        break;
      
      case 'learn_more':
        onAction?.('learn_more');
        break;
      
      case 'retry':
        setHasError(false);
        await handleAction('update_now');
        break;
    }
  };

  const getUpdateIcon = () => {
    if (!update) return null;

    switch (update.type) {
      case 'critical':
        return <AlertTriangle className="h-6 w-6 text-red-500" />;
      case 'maintenance':
        return <Zap className="h-6 w-6 text-orange-500" />;
      case 'feature':
        return <ArrowRight className="h-6 w-6 text-blue-500" />;
      case 'hmr':
      case 'development':
        return <Download className="h-6 w-6 text-purple-500" />;
      default:
        return <Info className="h-6 w-6 text-gray-500" />;
    }
  };

  const getUpdateTypeLabel = () => {
    if (!update) return 'Update';
    
    switch (update.type) {
      case 'critical':
        return 'Critical Security Update';
      case 'maintenance':
        return 'Scheduled Maintenance';
      case 'feature':
        return 'New Feature Available';
      case 'hmr':
        return 'Hot Module Replacement';
      case 'development':
        return 'Development Update';
      default:
        return 'System Update';
    }
  };

  const getUpdateTypeDescription = () => {
    if (!update) return '';
    
    switch (update.type) {
      case 'critical':
        return 'This update contains important security patches that should be applied immediately to protect your data.';
      case 'maintenance':
        return 'Scheduled maintenance to improve system performance and reliability.';
      case 'feature':
        return 'New functionality is available that enhances your experience.';
      case 'hmr':
        return 'Hot Module Replacement is updating the application in real-time.';
      case 'development':
        return 'Development environment updates are being applied.';
      default:
        return 'A system update is available that will improve performance and add new features.';
    }
  };

  const getPriorityColor = () => {
    if (!update) return 'default';
    
    switch (update.priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'normal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'default';
    }
  };

  if (!update) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {getUpdateIcon()}
            <div className="flex-1">
              <DialogTitle className="flex items-center gap-2">
                {getUpdateTypeLabel()}
                <Badge variant="outline" className={getPriorityColor()}>
                  {update.priority.toUpperCase()}
                </Badge>
              </DialogTitle>
              <DialogDescription className="mt-2">
                {getUpdateTypeDescription()}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Update Details */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">{update.title}</h4>
            <p className="text-sm text-muted-foreground">{update.message}</p>
            
            {update.description && (
              <p className="text-sm">{update.description}</p>
            )}

            {/* Version/Metadata Info */}
            {update.metadata && (
              <div className="text-xs text-muted-foreground space-y-1">
                {update.metadata.version && (
                  <div>Version: {update.metadata.version}</div>
                )}
                {update.metadata.duration && (
                  <div>Estimated time: {Math.ceil(update.metadata.duration / 1000)}s</div>
                )}
                {update.metadata.affectedModules && update.metadata.affectedModules.length > 0 && (
                  <div>Affected modules: {update.metadata.affectedModules.join(', ')}</div>
                )}
              </div>
            )}
          </div>

          {/* Progress Section */}
          {isUpdating && progress && (
            <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Update Progress</span>
                <span className="text-sm text-muted-foreground">{progress.progress}%</span>
              </div>
              
              <Progress value={progress.progress} className="h-2" />
              
              <div className="flex items-center gap-2 text-sm">
                {progress.phase === 'initializing' && <Loader2 className="h-4 w-4 animate-spin" />}
                {progress.phase === 'downloading' && <Download className="h-4 w-4 animate-bounce" />}
                {progress.phase === 'applying' && <Loader2 className="h-4 w-4 animate-spin" />}
                {progress.phase === 'verifying' && <CheckCircle className="h-4 w-4 animate-pulse" />}
                {progress.phase === 'completed' && <CheckCircle className="h-4 w-4 text-green-500" />}
                {progress.phase === 'failed' && <XCircle className="h-4 w-4 text-red-500" />}
                
                <span className="capitalize">{progress.phase.replace('_', ' ')}</span>
              </div>
              
              <p className="text-xs text-muted-foreground">{progress.message}</p>
              
              {progress.estimatedTime && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Estimated time remaining: {Math.ceil(progress.estimatedTime / 1000)}s
                </div>
              )}
            </div>
          )}

          {/* Error State */}
          {hasError && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                The update failed to complete. You can retry the update or dismiss this notification.
                {progress?.canRollback && (
                  <div className="mt-2 text-sm">
                    A rollback is available if needed.
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Completed State */}
          {progress?.phase === 'completed' && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Update completed successfully! The changes have been applied.
              </AlertDescription>
            </Alert>
          )}

          {/* Maintenance Warning */}
          {update.type === 'maintenance' && (
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                During maintenance, some features may be temporarily unavailable. 
                Your work will be preserved automatically.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          {/* Left side actions */}
          <div className="flex gap-2">
            {update.actions.map((action, index) => {
              const isPrimary = action.primary || action.action === 'update_now';
              const isDestructive = action.action === 'dismiss' || action.action === 'update_later';
              
              return (
                <Button
                  key={index}
                  variant={isPrimary ? 'default' : isDestructive ? 'outline' : 'secondary'}
                  size="sm"
                  disabled={isUpdating || action.disabled}
                  onClick={() => handleAction(action.action)}
                >
                  {isUpdating && action.action === 'update_now' && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {action.label}
                </Button>
              );
            })}
            
            {/* Retry button for failed updates */}
            {hasError && !update.actions.find(a => a.action === 'retry') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAction('retry')}
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Retry Update
              </Button>
            )}
          </div>
          
          {/* Close button */}
          {!isUpdating && (
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default UpdateModal;