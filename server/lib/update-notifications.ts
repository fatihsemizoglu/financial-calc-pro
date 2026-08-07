/**
 * Server-side update notification system
 *
 * Integrates with the real-time broadcaster to provide
 * comprehensive update management and notification handling.
 */

import {
  getRealtimeBroadcaster,
  RealtimeBroadcaster,
  BroadcastMessage,
} from './realtime-broadcaster';
import { nanoid } from 'nanoid';
import { EventEmitter } from 'events';
import { logger } from './logger.js';

// Types for update notifications
export interface UpdateNotification {
  id: string;
  type: 'maintenance' | 'update' | 'announcement' | 'error' | 'security' | 'feature';
  title: string;
  message: string;
  description?: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  timestamp: number;
  expiresAt?: number;
  targetAudience: 'all' | 'admins' | 'users' | 'anonymous';
  actions?: Array<{
    label: string;
    action: string;
    primary?: boolean;
  }>;
  metadata?: {
    version?: string;
    duration?: number;
    affectedModules?: string[];
    userData?: any;
    featureName?: string;
  };
}

export interface UpdateProgress {
  updateId: string;
  progress: number; // 0-100
  phase: 'initializing' | 'downloading' | 'applying' | 'verifying' | 'completed' | 'failed';
  message: string;
  estimatedTime?: number;
  canRollback?: boolean;
}

export interface UpdateSchedule {
  id: string;
  type: UpdateNotification['type'];
  title: string;
  message: string;
  scheduledTime: number;
  targetAudience: UpdateNotification['targetAudience'];
  priority: UpdateNotification['priority'];
  enabled: boolean;
}

export class UpdateNotificationServer extends EventEmitter {
  private broadcaster: RealtimeBroadcaster;
  private activeUpdates = new Map<string, UpdateNotification>();
  private updateProgress = new Map<string, UpdateProgress>();
  private scheduledUpdates = new Map<string, UpdateSchedule>();
  private maintenanceMode = false;

  constructor(broadcaster: RealtimeBroadcaster) {
    super();
    this.broadcaster = broadcaster;
    this.setupEventHandlers();
    this.startMaintenanceChecker();
  }

  private setupEventHandlers() {
    // Handle broadcast messages for updates
    this.broadcaster.on('update_available', (message: BroadcastMessage) => {
      this.handleUpdateAvailable(message);
    });

    this.broadcaster.on('update_progress', (message: BroadcastMessage) => {
      this.handleUpdateProgress(message);
    });

    this.broadcaster.on('maintenance_mode', (message: BroadcastMessage) => {
      this.handleMaintenanceMode(message);
    });
  }

  /**
   * Broadcast update notification to users
   */
  async broadcastUpdate(
    notification: Omit<UpdateNotification, 'id' | 'timestamp'>,
  ): Promise<string> {
    const update: UpdateNotification = {
      ...notification,
      id: nanoid(),
      timestamp: Date.now(),
    };

    this.activeUpdates.set(update.id, update);

    const message: BroadcastMessage = {
      type: 'update_available',
      payload: {
        update,
        broadcast: true,
      },
      timestamp: update.timestamp,
      messageId: update.id,
      targetAudience: update.targetAudience,
      priority: update.priority,
      persistent: true,
    };

    this.broadcaster.broadcastSystemUpdate(message);

    // Log the update broadcast
    logger.info(`📢 Broadcasting update "${update.title}" to ${update.targetAudience}`);

    return update.id;
  }

  /**
   * Send update progress to specific user
   */
  async sendProgress(userId: string, updateId: string, progress: UpdateProgress): Promise<void> {
    const message: BroadcastMessage = {
      type: 'update_progress',
      payload: {
        updateId,
        progress,
        targetUserId: userId,
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'users',
      priority: 'normal',
    };

    this.broadcaster.broadcastToUser(userId, message);
    this.updateProgress.set(updateId, progress);
  }

  /**
   * Broadcast update progress to all users
   */
  broadcastProgress(updateId: string, progress: UpdateProgress): void {
    const message: BroadcastMessage = {
      type: 'update_progress',
      payload: {
        updateId,
        progress,
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'all',
      priority: 'normal',
    };

    this.broadcaster.broadcastSystemUpdate(message);
    this.updateProgress.set(updateId, progress);
  }

  /**
   * Announce maintenance mode
   */
  async announceMaintenance(
    title: string,
    message: string,
    options: {
      duration?: number;
      severity?: 'info' | 'warning' | 'error' | 'success';
      startTime?: number;
      affectedServices?: string[];
    } = {},
  ): Promise<string> {
    const notification: Omit<UpdateNotification, 'id' | 'timestamp'> = {
      type: 'maintenance',
      title,
      message,
      description: `Scheduled maintenance. Estimated duration: ${Math.ceil((options.duration || 3600000) / 60000)} minutes`,
      priority: 'high',
      targetAudience: 'all',
      actions: [
        { label: 'Learn More', action: 'learn_more', primary: true },
        { label: 'Continue Working', action: 'continue_working' },
      ],
      metadata: {
        duration: options.duration,
        affectedModules: options.affectedServices,
      },
    };

    const updateId = await this.broadcastUpdate(notification);

    // Set maintenance mode
    this.maintenanceMode = true;

    // Schedule maintenance end
    if (options.startTime && options.duration) {
      setTimeout(() => {
        this.endMaintenance();
      }, options.duration);
    }

    return updateId;
  }

  /**
   * End maintenance mode
   */
  endMaintenance(): void {
    this.maintenanceMode = false;

    const message: BroadcastMessage = {
      type: 'maintenance_end',
      payload: {
        title: 'Maintenance Complete',
        message: 'The system is now back online and fully operational.',
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'all',
      priority: 'normal',
    };

    this.broadcaster.broadcastSystemUpdate(message);

    logger.info('✅ Maintenance mode ended');
  }

  /**
   * Schedule an update for future delivery
   */
  scheduleUpdate(schedule: Omit<UpdateSchedule, 'id'>): string {
    const id = nanoid();
    const updateSchedule: UpdateSchedule = {
      ...schedule,
      id,
    };

    this.scheduledUpdates.set(id, updateSchedule);

    // Calculate delay
    const delay = schedule.scheduledTime - Date.now();

    if (delay > 0) {
      setTimeout(() => {
        this.deliverScheduledUpdate(id);
      }, delay);
    } else {
      // Schedule in the past, deliver immediately
      this.deliverScheduledUpdate(id);
    }

    logger.info(
      `⏰ Scheduled update "${schedule.title}" for ${new Date(schedule.scheduledTime).toISOString()}`,
    );

    return id;
  }

  /**
   * Deliver a scheduled update
   */
  private async deliverScheduledUpdate(scheduleId: string): Promise<void> {
    const schedule = this.scheduledUpdates.get(scheduleId);
    if (!schedule || !schedule.enabled) {
      return;
    }

    const notification: Omit<UpdateNotification, 'id' | 'timestamp'> = {
      type: schedule.type,
      title: schedule.title,
      message: schedule.message,
      priority: schedule.priority,
      targetAudience: schedule.targetAudience,
    };

    await this.broadcastUpdate(notification);
    this.scheduledUpdates.delete(scheduleId);
  }

  /**
   * Cancel a scheduled update
   */
  cancelScheduledUpdate(scheduleId: string): void {
    const schedule = this.scheduledUpdates.get(scheduleId);
    if (schedule) {
      schedule.enabled = false;
      logger.info(`🗑️ Cancelled scheduled update "${schedule.title}"`);
    }
  }

  /**
   * Send security update
   */
  async sendSecurityUpdate(
    title: string,
    message: string,
    critical: boolean = true,
  ): Promise<string> {
    const notification: Omit<UpdateNotification, 'id' | 'timestamp'> = {
      type: 'security',
      title,
      message,
      priority: critical ? 'critical' : 'high',
      targetAudience: 'all',
      actions: [
        { label: 'Update Now', action: 'update_now', primary: true },
        { label: 'Learn More', action: 'learn_more' },
      ],
    };

    return await this.broadcastUpdate(notification);
  }

  /**
   * Send feature announcement
   */
  async announceFeature(title: string, message: string, featureName: string): Promise<string> {
    const notification: Omit<UpdateNotification, 'id' | 'timestamp'> = {
      type: 'feature',
      title,
      message,
      description: `New feature: ${featureName}`,
      priority: 'normal',
      targetAudience: 'all',
      actions: [
        { label: 'Try Now', action: 'learn_more', primary: true },
        { label: 'Learn More', action: 'learn_more' },
      ],
      metadata: {
        featureName,
        affectedModules: [featureName],
      },
    };

    return await this.broadcastUpdate(notification);
  }

  /**
   * Send development/HMR update (admin only)
   */
  async sendHMRUpdate(message: string, affectedModules: string[] = []): Promise<void> {
    const message_data: BroadcastMessage = {
      type: 'hmr_update',
      payload: {
        message,
        affectedModules,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      messageId: nanoid(),
      targetAudience: 'admins',
      priority: 'low',
    };

    this.broadcaster.broadcastToAdmins(message_data);
  }

  /**
   * Check if system is in maintenance mode
   */
  isMaintenanceMode(): boolean {
    return this.maintenanceMode;
  }

  /**
   * Get active updates
   */
  getActiveUpdates(): UpdateNotification[] {
    return Array.from(this.activeUpdates.values());
  }

  /**
   * Get update progress
   */
  getUpdateProgress(updateId?: string): Map<string, UpdateProgress> | UpdateProgress | undefined {
    if (updateId) {
      return this.updateProgress.get(updateId);
    }
    return this.updateProgress;
  }

  /**
   * Get scheduled updates
   */
  getScheduledUpdates(): UpdateSchedule[] {
    return Array.from(this.scheduledUpdates.values());
  }

  /**
   * Event handlers
   */
  private handleUpdateAvailable(message: BroadcastMessage): void {
    const { update } = message.payload;
    this.emit('update_available', update);
  }

  private handleUpdateProgress(message: BroadcastMessage): void {
    const { updateId, progress } = message.payload;
    this.emit('update_progress', updateId, progress);
  }

  private handleMaintenanceMode(message: BroadcastMessage): void {
    this.maintenanceMode = true;
    this.emit('maintenance_mode', message.payload);
  }

  /**
   * Start maintenance mode checker
   */
  private startMaintenanceChecker(): void {
    // Check for scheduled maintenance every minute
    setInterval(() => {
      this.checkMaintenanceSchedule();
    }, 60000);
  }

  /**
   * Check scheduled maintenance
   */
  private async checkMaintenanceSchedule(): Promise<void> {
    const now = Date.now();

    // Find scheduled maintenance that should start now
    for (const [id, schedule] of Array.from(this.scheduledUpdates.entries())) {
      if (schedule.enabled && schedule.type === 'maintenance' && schedule.scheduledTime <= now) {
        await this.announceMaintenance(schedule.title, schedule.message, {
          startTime: now,
          duration: 3600000, // Default 1 hour
        });
        this.scheduledUpdates.delete(id);
      }
    }
  }

  /**
   * Get system status for updates
   */
  getUpdateStatus(): {
    activeUpdates: number;
    maintenanceMode: boolean;
    scheduledUpdates: number;
    recentUpdates: UpdateNotification[];
  } {
    const recent = Array.from(this.activeUpdates.values())
      .filter((update) => Date.now() - update.timestamp < 24 * 60 * 60 * 1000)
      .sort((a, b) => b.timestamp - a.timestamp);

    return {
      activeUpdates: this.activeUpdates.size,
      maintenanceMode: this.maintenanceMode,
      scheduledUpdates: this.scheduledUpdates.size,
      recentUpdates: recent,
    };
  }
}

// Export singleton instance
let updateNotificationServer: UpdateNotificationServer | null = null;

export function initializeUpdateNotificationServer(): UpdateNotificationServer {
  if (updateNotificationServer) {
    return updateNotificationServer;
  }

  const broadcaster = getRealtimeBroadcaster();
  if (!broadcaster) {
    throw new Error('Real-time broadcaster not initialized');
  }

  updateNotificationServer = new UpdateNotificationServer(broadcaster);
  return updateNotificationServer;
}

export function getUpdateNotificationServer(): UpdateNotificationServer | null {
  return updateNotificationServer;
}

export default updateNotificationServer;
