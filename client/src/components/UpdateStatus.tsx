import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download, 
  RefreshCw, 
  Settings, 
  XCircle,
  ArrowRight,
  Info,
  Wrench
} from 'lucide-react';
import { updateManager, UpdateNotification, UpdateProgress } from '../lib/update-notifications';
import { cn } from '@/lib/utils';

interface UpdateStatusProps {
  className?: string;
  showDevelopmentStatus?: boolean;
  compact?: boolean;
}

export function UpdateStatus({ 
  className, 
  showDevelopmentStatus = true, 
  compact = false 
}: UpdateStatusProps) {
  const [activeUpdates, setActiveUpdates] = useState<UpdateNotification[]>([]);
  const [updateProgress, setUpdateProgress] = useState<Map<string, UpdateProgress>>(new Map());
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize update manager
    updateManager.initializeRealtime();
    
    // Load active updates
    const updates = updateManager.getActiveUpdates();
    setActiveUpdates(updates);

    setIsInitialized(true);

    // Set up progress tracking
    const handleProgress = (progress: UpdateProgress) => {
      setUpdateProgress(prev => new Map(prev.set(progress.updateId, progress)));
    };

    // Register progress callbacks for active updates
    updates.forEach(update => {
      updateManager.registerProgressCallback(update.id, handleProgress);
    });

    return () => {
      // Cleanup callbacks
      updates.forEach(update => {
        updateManager.unregisterProgressCallback(update.id, handleProgress);
      });
    };
  }, []);

  const getUpdateTypeIcon = (type: UpdateNotification['type']) => {
    switch (type) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'maintenance':
        return <Wrench className="h-4 w-4 text-orange-500" />;
      case 'feature':
        return <ArrowRight className="h-4 w-4 text-blue-500" />;
      case 'background':
        return <Download className="h-4 w-4 text-green-500" />;
      case 'hmr':
      case 'development':
        return <RefreshCw className="h-4 w-4 text-purple-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getUpdateTypeLabel = (type: UpdateNotification['type']) => {
    switch (type) {
      case 'critical':
        return 'Critical Update';
      case 'maintenance':
        return 'Maintenance';
      case 'feature':
        return 'New Feature';
      case 'background':
        return 'Background Update';
      case 'hmr':
        return 'Hot Reload';
      case 'development':
        return 'Development';
      default:
        return 'Update';
    }
  };

  const getUpdateTypeColor = (type: UpdateNotification['type']) => {
    switch (type) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'feature':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'background':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'hmr':
      case 'development':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getProgressIcon = (phase: UpdateProgress['phase']) => {
    switch (phase) {
      case 'initializing':
        return <Settings className="h-4 w-4 animate-spin" />;
      case 'downloading':
        return <Download className="h-4 w-4 animate-bounce" />;
      case 'applying':
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'verifying':
        return <CheckCircle className="h-4 w-4 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {activeUpdates.length > 0 && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <RefreshCw className="h-3 w-3" />
            {activeUpdates.length} update{activeUpdates.length !== 1 ? 's' : ''}
          </Badge>
        )}
        
        {updateProgress.size > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Updating...
          </div>
        )}
      </div>
    );
  }

  if (!isInitialized || (activeUpdates.length === 0 && updateProgress.size === 0)) {
    if (!showDevelopmentStatus) return null;
    
    return (
      <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
        <CheckCircle className="h-4 w-4 text-green-500" />
        All systems up to date
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Active Updates */}
      {activeUpdates.map((update) => {
        const progress = updateProgress.get(update.id);
        
        return (
          <Card key={update.id} className={cn(
            "transition-all duration-200",
            getUpdateTypeColor(update.type)
          )}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getUpdateTypeIcon(update.type)}
                  <div>
                    <CardTitle className="text-sm font-medium">
                      {getUpdateTypeLabel(update.type)}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {update.title}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {new Date(update.timestamp).toLocaleTimeString()}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <p className="text-sm mb-3">{update.message}</p>
              
              {/* Progress Bar */}
              {progress && (
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      {getProgressIcon(progress.phase)}
                      <span className="capitalize">{progress.phase.replace('_', ' ')}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {progress.progress}%
                    </span>
                  </div>
                  <Progress value={progress.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground">{progress.message}</p>
                </div>
              )}
              
              {/* Actions */}
              <div className="flex gap-2">
                {update.actions.map((action, index) => (
                  <Button
                    key={index}
                    size="sm"
                    variant={action.primary ? "default" : "outline"}
                    disabled={action.disabled}
                    onClick={() => {
                      switch (action.action) {
                        case 'update_now':
                          updateManager.executeUpdate(update.id, 'immediate');
                          break;
                        case 'update_later':
                          updateManager.dismissUpdate(update.id);
                          break;
                        case 'dismiss':
                          updateManager.dismissUpdate(update.id);
                          break;
                        case 'learn_more':
                          // Handle learn more
                          break;
                      }
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      {/* Development Status */}
      {showDevelopmentStatus && (
        <Alert>
          <Wrench className="h-4 w-4" />
          <AlertDescription>
            Development mode active. Hot reload updates will be applied automatically.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default UpdateStatus;