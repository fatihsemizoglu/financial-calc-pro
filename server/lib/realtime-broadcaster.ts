import { EventEmitter } from 'events';
import { nanoid } from 'nanoid';
import { getWebSocketServer } from './websocket-server.js';
import { getSSEHandler } from './sse-handler.js';
import { hotReload, HotReloadEvent } from './hot-reload.js';
import { logger } from './logger.js';

// Types for broadcasting system
export interface BroadcastMessage {
  type: string;
  payload: any;
  timestamp: number;
  messageId?: string;
  targetAudience?: 'all' | 'admins' | 'users' | 'anonymous';
  userId?: string;
  role?: string;
  channel?: string;
  priority?: 'low' | 'normal' | 'high' | 'critical';
  persistent?: boolean;
}

export interface SystemUpdate {
  id: string;
  type: 'maintenance' | 'update' | 'announcement' | 'error';
  title: string;
  message: string;
  timestamp: number;
  expiresAt?: number;
  severity: 'info' | 'warning' | 'error' | 'success';
  targetAudience?: 'all' | 'admins' | 'users' | 'anonymous';
  actions?: Array<{
    label: string;
    action: string;
    primary?: boolean;
  }>;
}

export class RealtimeBroadcaster extends EventEmitter {
  private systemUpdates = new Map<string, SystemUpdate>();
  private activeAnnouncements = new Map<string, SystemUpdate>();
  private broadcastQueue: BroadcastMessage[] = [];
  private isProcessing = false;
  private hotReloadIntegration = true;
  private broadcastInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    super();
    logger.info('📡 Initializing real-time broadcaster...');

    this.setupHotReloadIntegration();
    this.setupSystemMessageHandlers();
    this.startBroadcastProcessor();

    logger.info('✅ Real-time broadcaster initialized');
  }

  private setupHotReloadIntegration() {
    if (!this.hotReloadIntegration) return;

    logger.info('🔗 Integrating with hot reload system...');

    // Listen to hot reload events
    hotReload.on('reload-start', (event: HotReloadEvent) => {
      logger.info('🔥 Hot reload started, broadcasting event...');
      this.broadcastSystemUpdate({
        type: 'hot_reload_start',
        payload: {
          message: 'Server is updating...',
          eventId: event.id,
          duration: event.duration,
          affectedModules: event.filePath ? [event.filePath] : [],
        },
        timestamp: Date.now(),
        messageId: nanoid(),
        targetAudience: 'admins',
        priority: 'normal',
      });
    });

    hotReload.on('reload-success', (event: HotReloadEvent) => {
      logger.info('✅ Hot reload completed, broadcasting success...');
      this.broadcastSystemUpdate({
        type: 'hot_reload_success',
        payload: {
          message: 'Server update completed successfully',
          eventId: event.id,
          duration: event.duration,
        },
        timestamp: Date.now(),
        messageId: nanoid(),
        targetAudience: 'admins',
        priority: 'low',
      });
    });

    hotReload.on('reload-error', (event: HotReloadEvent) => {
      logger.info('❌ Hot reload failed, broadcasting error...');
      this.broadcastSystemUpdate({
        type: 'hot_reload_error',
        payload: {
          message: 'Server update failed',
          eventId: event.id,
          error: event.error,
          duration: event.duration,
        },
        timestamp: Date.now(),
        messageId: nanoid(),
        targetAudience: 'admins',
        priority: 'high',
      });
    });

    logger.info('✅ Hot reload integration configured');
  }

  private setupSystemMessageHandlers() {
    // Handle system-wide announcements
    this.on('system_announcement', (message: BroadcastMessage) => {
      this.handleSystemAnnouncement(message);
    });

    // Handle maintenance notifications
    this.on('maintenance_mode', (message: BroadcastMessage) => {
      this.handleMaintenanceMode(message);
    });

    // Handle content updates
    this.on('content_update', (message: BroadcastMessage) => {
      this.handleContentUpdate(message);
    });

    // Handle admin notifications
    this.on('admin_notification', (message: BroadcastMessage) => {
      this.handleAdminNotification(message);
    });
  }

  private startBroadcastProcessor() {
    this.broadcastInterval = setInterval(() => {
      this.processBroadcastQueue();
    }, 100);
  }

  private processBroadcastQueue() {
    if (this.isProcessing || this.broadcastQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      // Drain the entire queue per tick instead of one message
      while (this.broadcastQueue.length > 0) {
        const message = this.broadcastQueue.shift();
        if (message) {
          this.processMessage(message);
        }
      }
    } catch (error) {
      logger.error('❌ Error processing broadcast queue:', { error });
    } finally {
      this.isProcessing = false;
    }
  }

  private processMessage(message: BroadcastMessage) {
    const wsServer = getWebSocketServer();
    const sseHandler = getSSEHandler();

    if (!wsServer && !sseHandler) {
      logger.warn('⚠️ No real-time handlers available for broadcasting');
      return;
    }

    // Determine target audience
    let targetCount = 0;
    const targetMessage = {
      type: message.type,
      payload: message.payload,
      timestamp: message.timestamp,
      messageId: message.messageId || nanoid(),
      userId: message.userId,
      targetUsers: message.userId ? [message.userId] : undefined,
      targetRoles: message.role ? [message.role] : undefined,
      broadcast: message.targetAudience === 'all',
    };

    // Broadcast based on target audience
    switch (message.targetAudience) {
      case 'admins':
        if (wsServer) targetCount += wsServer.broadcastToAdmins(targetMessage as any);
        if (sseHandler) targetCount += sseHandler.broadcastToAdmins(targetMessage as any);
        break;
      case 'users':
        if (wsServer) targetCount += wsServer.broadcastToRole('user', targetMessage as any);
        if (sseHandler) targetCount += sseHandler.broadcastToRole('user', targetMessage as any);
        break;
      case 'anonymous':
        // Send to all non-authenticated users
        // This would require filtering in the connection handlers
        if (wsServer) targetCount += wsServer.broadcast(targetMessage as any);
        if (sseHandler) targetCount += sseHandler.broadcast(targetMessage as any);
        break;
      default: // 'all'
        if (wsServer) targetCount += wsServer.broadcast(targetMessage as any);
        if (sseHandler) targetCount += sseHandler.broadcast(targetMessage as any);
        break;
    }

    logger.info(`📡 Broadcasted "${message.type}" to ${targetCount} connections`);
  }

  // Public API methods
  public broadcast(message: BroadcastMessage) {
    this.broadcastQueue.push(message);
  }

  public broadcastToAll(message: Omit<BroadcastMessage, 'targetAudience'>) {
    this.broadcast({
      ...message,
      targetAudience: 'all',
    });
  }

  public broadcastToAdmins(message: Omit<BroadcastMessage, 'targetAudience'>) {
    this.broadcast({
      ...message,
      targetAudience: 'admins',
    });
  }

  public broadcastToUsers(message: Omit<BroadcastMessage, 'targetAudience'>) {
    this.broadcast({
      ...message,
      targetAudience: 'users',
    });
  }

  public broadcastToUser(
    userId: string,
    message: Omit<BroadcastMessage, 'userId' | 'targetAudience'>,
  ) {
    this.broadcast({
      ...message,
      userId,
      targetAudience: 'users', // Will be filtered by userId in processMessage
    });
  }

  public broadcastSystemUpdate(message: BroadcastMessage) {
    this.broadcastToAll(message);

    // Store persistent updates
    if (message.persistent) {
      const update: SystemUpdate = {
        id: message.messageId || nanoid(),
        type: message.payload.type || 'announcement',
        title: message.payload.title || 'System Update',
        message: message.payload.message || message.payload.text || '',
        timestamp: message.timestamp,
        expiresAt: message.payload.expiresAt,
        severity: message.payload.severity || 'info',
        targetAudience: message.targetAudience,
        actions: message.payload.actions,
      };

      this.systemUpdates.set(update.id, update);

      // Clean up expired updates periodically
      setTimeout(
        () => {
          this.systemUpdates.delete(update.id);
        },
        24 * 60 * 60 * 1000,
      ); // 24 hours
    }
  }

  public announceMaintenance(
    title: string,
    message: string,
    options?: {
      duration?: number;
      severity?: 'info' | 'warning' | 'error' | 'success';
      actions?: Array<{ label: string; action: string; primary?: boolean }>;
    },
  ) {
    const update: SystemUpdate = {
      id: nanoid(),
      type: 'maintenance',
      title,
      message,
      timestamp: Date.now(),
      expiresAt: options?.duration ? Date.now() + options.duration : undefined,
      severity: options?.severity || 'warning',
      targetAudience: 'all',
      actions: options?.actions,
    };

    this.activeAnnouncements.set(update.id, update);

    this.broadcastSystemUpdate({
      type: 'maintenance_announcement',
      payload: update,
      timestamp: update.timestamp,
      messageId: update.id,
      targetAudience: 'all',
      priority: 'high',
      persistent: true,
    });
  }

  public clearAnnouncement(announcementId: string) {
    this.activeAnnouncements.delete(announcementId);

    this.broadcastSystemUpdate({
      type: 'announcement_cleared',
      payload: { announcementId },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'all',
      priority: 'normal',
    });
  }

  public notifyContentChange(
    contentType: string,
    action: 'create' | 'update' | 'delete',
    contentId: string,
    title: string,
  ) {
    this.broadcastSystemUpdate({
      type: `content_${action}`,
      payload: {
        contentType,
        contentId,
        title,
        action,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'admins',
      priority: 'normal',
    });
  }

  public notifyNewFeedback(feedbackId: string, userEmail?: string) {
    this.broadcastToAdmins({
      type: 'new_feedback',
      payload: {
        feedbackId,
        userEmail,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      priority: 'normal',
    });
  }

  public notifyUserActivity(activity: string, userId?: string, details?: any) {
    this.broadcastToAdmins({
      type: 'user_activity',
      payload: {
        activity,
        userId,
        details,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      priority: 'low',
    });
  }

  public notifySystemMetrics(metrics: any) {
    this.broadcastToAdmins({
      type: 'metrics_update',
      payload: {
        metrics,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      priority: 'low',
    });
  }

  /**
   * Broadcast new activity log entry to all admin users in real-time
   * Used to provide live activity feeds on the dashboard
   */
  public broadcastActivityLog(activityData: {
    id: string;
    userId: string | null;
    username: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    entityName: string | null;
    details: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string | null;
  }) {
    this.broadcastToAdmins({
      type: 'activity_log',
      payload: activityData,
      timestamp: Date.now(),
      messageId: nanoid(),
      priority: 'normal',
    });
  }

  // Event handlers
  private handleSystemAnnouncement(message: BroadcastMessage) {
    logger.info('📢 Processing system announcement: ' + message.payload.title);
  }

  private handleMaintenanceMode(message: BroadcastMessage) {
    logger.info('🔧 Processing maintenance mode: ' + message.payload.title);
  }

  private handleContentUpdate(message: BroadcastMessage) {
    logger.info(
      '📝 Processing content update: ' + message.payload.contentType + ' ' + message.payload.action,
    );
  }

  private handleAdminNotification(message: BroadcastMessage) {
    logger.info('👤 Processing admin notification: ' + message.payload.activity);
  }

  // Utility methods
  public getActiveAnnouncements(): SystemUpdate[] {
    const now = Date.now();
    return Array.from(this.activeAnnouncements.values()).filter(
      (update) => !update.expiresAt || update.expiresAt > now,
    );
  }

  public getSystemUpdates(): SystemUpdate[] {
    const now = Date.now();
    return Array.from(this.systemUpdates.values()).filter(
      (update) => !update.expiresAt || update.expiresAt > now,
    );
  }

  public getBroadcastStats() {
    const wsServer = getWebSocketServer();
    const sseHandler = getSSEHandler();

    return {
      queueLength: this.broadcastQueue.length,
      activeAnnouncements: this.activeAnnouncements.size,
      systemUpdates: this.systemUpdates.size,
      websocket: wsServer ? wsServer.getConnectionStats() : null,
      sse: sseHandler ? sseHandler.getConnectionStats() : null,
    };
  }

  public destroy() {
    logger.info('🧹 Destroying real-time broadcaster...');

    // Clear interval to prevent memory leak
    if (this.broadcastInterval) {
      clearInterval(this.broadcastInterval);
      this.broadcastInterval = null;
    }

    // Clear all data
    this.systemUpdates.clear();
    this.activeAnnouncements.clear();
    this.broadcastQueue = [];

    // Remove all listeners
    this.removeAllListeners();
  }
}

// Export singleton instance
let broadcaster: RealtimeBroadcaster | null = null;

export function initializeRealtimeBroadcaster(): RealtimeBroadcaster {
  if (broadcaster) {
    logger.info('⚠️ Real-time broadcaster already initialized');
    return broadcaster;
  }

  broadcaster = new RealtimeBroadcaster();
  return broadcaster;
}

export function getRealtimeBroadcaster(): RealtimeBroadcaster | null {
  return broadcaster;
}

export default broadcaster;
