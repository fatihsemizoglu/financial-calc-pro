import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  X, 
  ExternalLink, 
  Clock, 
  Shield,
  Zap,
  ArrowRight,
  Settings,
  Wrench
} from 'lucide-react';
import { UpdateNotification, updateManager } from '../lib/update-notifications';
import { cn } from '@/lib/utils';

interface UpdateBannerProps {
  className?: string;
  compact?: boolean;
  dismissible?: boolean;
  maxHeight?: number;
}

export function UpdateBanner({ 
  className, 
  compact = false, 
  dismissible = true,
  maxHeight 
}: UpdateBannerProps) {
  const [activeUpdates, setActiveUpdates] = useState<UpdateNotification[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load active updates
    const updates = updateManager.getActiveUpdates();
    setActiveUpdates(updates);

    // Set up periodic updates
    const interval = setInterval(() => {
      const currentUpdates = updateManager.getActiveUpdates();
      setActiveUpdates(currentUpdates);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleDismiss = (updateId: string) => {
    updateManager.dismissUpdate(updateId);
    setDismissed(prev => new Set(prev).add(updateId));
  };

  const handleAction = async (action: string, updateId: string) => {
    switch (action) {
      case 'update_now':
        await updateManager.executeUpdate(updateId, 'immediate');
        break;
      case 'update_later':
        updateManager.dismissUpdate(updateId);
        break;
      case 'learn_more':
        // Open external documentation or modal
        window.open('/docs/updates', '_blank');
        break;
      case 'continue_working':
        // Just dismiss for now
        handleDismiss(updateId);
        break;
    }
  };

  const getUpdateIcon = (type: UpdateNotification['type']) => {
    switch (type) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4" />;
      case 'maintenance':
        return <Wrench className="h-4 w-4" />;
      case 'feature':
        return <ArrowRight className="h-4 w-4" />;
      case 'background':
        return <Settings className="h-4 w-4" />;
      case 'hmr':
      case 'development':
        return <Zap className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getVariant = (type: UpdateNotification['type'], priority: UpdateNotification['priority']) => {
    if (type === 'critical' || priority === 'critical') {
      return 'destructive' as const;
    }
    if (type === 'maintenance') {
      return 'default' as const;
    }
    return 'default' as const;
  };

  const getUpdateTypeLabel = (type: UpdateNotification['type']) => {
    switch (type) {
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
      case 'background':
        return 'Background Update';
      default:
        return 'System Update';
    }
  };

  const getUpdateTypeColor = (type: UpdateNotification['type']) => {
    switch (type) {
      case 'critical':
        return 'text-red-600';
      case 'maintenance':
        return 'text-orange-600';
      case 'feature':
        return 'text-blue-600';
      case 'background':
        return 'text-green-600';
      case 'hmr':
      case 'development':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  // Filter out dismissed updates
  const visibleUpdates = activeUpdates.filter(update => !dismissed.has(update.id));

  if (visibleUpdates.length === 0) {
    return null;
  }

  return (
    <div className={cn("space-y-2", className)}>
      {visibleUpdates.map((update) => {
        const isDismissed = dismissed.has(update.id);
        if (isDismissed) return null;

        return (
          <Alert 
            key={update.id} 
            variant={getVariant(update.type, update.priority)}
            className={cn(
              "relative transition-all duration-200",
              compact ? "py-2" : "py-3",
              maxHeight && `max-h-[${maxHeight}px] overflow-hidden`
            )}
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={cn("flex-shrink-0 mt-0.5", getUpdateTypeColor(update.type))}>
                {getUpdateIcon(update.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {getUpdateTypeLabel(update.type)}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {update.priority.toUpperCase()}
                      </Badge>
                      {update.metadata?.version && (
                        <Badge variant="secondary" className="text-xs">
                          v{update.metadata.version}
                        </Badge>
                      )}
                    </div>

                    {/* Title and Message */}
                    <h4 className={cn(
                      "font-semibold mb-1",
                      compact ? "text-sm" : "text-base"
                    )}>
                      {update.title}
                    </h4>
                    
                    <AlertDescription className={cn(
                      "text-sm leading-relaxed",
                      compact && "line-clamp-2"
                    )}>
                      {update.message}
                    </AlertDescription>

                    {/* Additional Info */}
                    {update.description && !compact && (
                      <p className="text-sm mt-2 text-muted-foreground">
                        {update.description}
                      </p>
                    )}

                    {/* Metadata */}
                    {update.metadata && !compact && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        {update.metadata.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>~{Math.ceil(update.metadata.duration / 1000)}s</span>
                          </div>
                        )}
                        {update.metadata.affectedModules && update.metadata.affectedModules.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Settings className="h-3 w-3" />
                            <span>{update.metadata.affectedModules.length} modules</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Timestamp */}
                    <div className="mt-2 text-xs text-muted-foreground">
                      {new Date(update.timestamp).toLocaleString()}
                      {update.expiresAt && (
                        <span className="ml-2">
                          • Expires {new Date(update.expiresAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dismiss Button */}
                  {dismissible && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0 h-6 w-6 p-0 hover:bg-transparent"
                      onClick={() => handleDismiss(update.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Actions */}
                {update.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {update.actions.map((action, index) => (
                      <Button
                        key={index}
                        size={compact ? "sm" : "default"}
                        variant={action.primary ? "default" : "outline"}
                        className="h-8"
                        onClick={() => handleAction(action.action, update.id)}
                      >
                        {action.label}
                        {action.action === 'learn_more' && (
                          <ExternalLink className="h-3 w-3 ml-1" />
                        )}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Progress indicator for active updates */}
            {update.priority === 'critical' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-200">
                <div className="h-full bg-red-500 animate-pulse" />
              </div>
            )}

            {/* Security indicator for critical updates */}
            {update.type === 'critical' && (
              <div className="absolute top-2 right-12">
                <Shield className="h-4 w-4 text-red-500" />
              </div>
            )}
          </Alert>
        );
      })}
    </div>
  );
}

export default UpdateBanner;