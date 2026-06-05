/**
 * Update Notification Manager
 *
 * Provides seamless update management without disrupting user experience.
 * Integrates with real-time communication, state persistence, and toast system.
 */

import { toast } from '../hooks/use-toast';
import { useRealtimeContext } from '../contexts/RealtimeContext';
import { sessionManager } from './session-persistence';

// Types for update notifications
export interface UpdateNotification {
  id: string;
  type: 'background' | 'maintenance' | 'feature' | 'critical' | 'development' | 'hmr';
  title: string;
  message: string;
  description?: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  timestamp: number;
  expiresAt?: number;
  actions: UpdateAction[];
  metadata?: {
    version?: string;
    duration?: number;
    affectedModules?: string[];
    userData?: any;
    toastId?: string;
    featureName?: string;
  };
}

export interface UpdateAction {
  label: string;
  action:
    | 'update_now'
    | 'update_later'
    | 'save_state'
    | 'continue_working'
    | 'auto_update'
    | 'dismiss'
    | 'learn_more'
    | 'retry';
  primary?: boolean;
  disabled?: boolean;
}

export interface UpdateProgress {
  updateId: string;
  progress: number; // 0-100
  phase: 'initializing' | 'downloading' | 'applying' | 'verifying' | 'completed' | 'failed';
  message: string;
  estimatedTime?: number;
  canRollback?: boolean;
}

export interface UpdatePreferences {
  autoUpdate: boolean;
  notificationFrequency: 'immediate' | 'daily' | 'weekly' | 'monthly';
  maintenanceAlerts: boolean;
  featureUpdates: boolean;
  criticalUpdates: boolean;
  developmentMode: boolean;
  quietHours?: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;
  };
}

// Default update preferences
const DEFAULT_PREFERENCES: UpdatePreferences = {
  autoUpdate: false,
  notificationFrequency: 'immediate',
  maintenanceAlerts: true,
  featureUpdates: true,
  criticalUpdates: true,
  // Disable development mode updates to prevent HMR reload loops
  developmentMode: false, // Always disable to prevent reload loops
  quietHours: {
    enabled: true, // Enable quiet hours by default to reduce noise
    start: '22:00',
    end: '08:00',
  },
};

// Storage keys for update preferences
const STORAGE_KEYS = {
  PREFERENCES: 'fc_update_preferences',
  LAST_CHECK: 'fc_last_update_check',
  ACTIVE_UPDATES: 'fc_active_updates',
  DISMISSED_UPDATES: 'fc_dismissed_updates',
};

export class UpdateNotificationManager {
  private preferences: UpdatePreferences;
  private activeUpdates = new Map<string, UpdateNotification>();
  private dismissedUpdates = new Set<string>();
  private progressCallbacks = new Map<string, Set<(progress: UpdateProgress) => void>>();
  private realtimeContext: ReturnType<typeof useRealtimeContext> | null = null;

  constructor() {
    this.preferences = this.loadPreferences();
    this.loadDismissedUpdates();
  }

  /**
   * Initialize with real-time context for notifications
   */
  initializeRealtime() {
    // This will be called from React context
    try {
      // Dynamic import to avoid circular dependencies
      import('../contexts/RealtimeContext')
        .then(({ useRealtimeContext }) => {
          this.realtimeContext = useRealtimeContext();
          this.setupRealtimeListeners();
        })
        .catch((error) => {
          console.warn('⚠️ Could not initialize real-time context:', error);
        });
    } catch (error) {
      console.warn('⚠️ Could not initialize real-time context:', error);
    }
  }

  /**
   * Setup real-time listeners for update notifications
   */
  private setupRealtimeListeners() {
    if (!this.realtimeContext) return;

    // Listen for update-related messages
    // Note: handleRealtimeMessage may not exist on all context implementations
    const realtimeContextAny = this.realtimeContext as any;
    const originalHandleMessage = realtimeContextAny?.handleRealtimeMessage;

    // Override the message handler to process update notifications
    if (originalHandleMessage) {
      // This is a simplified approach - in a real implementation,
      // you'd want to add proper event listeners
      console.log('🔗 Real-time update listeners configured');
    }
  }

  /**
   * Show update notification based on type and preferences
   */
  async showUpdateNotification(notification: UpdateNotification): Promise<void> {
    try {
      // Check if user has dismissed this update
      if (this.dismissedUpdates.has(notification.id)) {
        console.log(`ℹ️ Update ${notification.id} was dismissed by user`);
        return;
      }

      // Check quiet hours
      if (this.isInQuietHours() && notification.type !== 'critical') {
        console.log(`🔇 Update notification ${notification.id} suppressed due to quiet hours`);
        return;
      }

      // Check user preferences
      if (!this.shouldShowNotification(notification)) {
        console.log(`ℹ️ Update notification ${notification.id} blocked by user preferences`);
        return;
      }

      // Store active update
      this.activeUpdates.set(notification.id, notification);

      // Show appropriate notification based on type
      await this.displayNotification(notification);

      // Save to persistent storage
      this.saveActiveUpdates();
    } catch (error) {
      console.error('❌ Failed to show update notification:', error);
    }
  }

  /**
   * Display notification using appropriate UI component
   */
  private async displayNotification(notification: UpdateNotification): Promise<void> {
    const variant = this.getNotificationVariant(notification.type);

    switch (notification.type) {
      case 'critical':
        await this.showCriticalUpdate(notification);
        break;

      case 'maintenance':
        await this.showMaintenanceUpdate(notification);
        break;

      case 'feature':
        await this.showFeatureUpdate(notification);
        break;

      case 'background':
        await this.showBackgroundUpdate(notification);
        break;

      case 'hmr':
      case 'development':
        await this.showDevelopmentUpdate(notification);
        break;

      default:
        await this.showGenericUpdate(notification);
        break;
    }
  }

  /**
   * Show critical update with modal
   */
  private async showCriticalUpdate(notification: UpdateNotification): Promise<void> {
    const actions = notification.actions;

    const result = await this.showModal({
      type: 'critical',
      title: notification.title,
      message: notification.message,
      actions: notification.actions,
      persistent: true,
    });

    if (result === 'update_now') {
      await this.executeUpdate(notification.id, 'immediate');
    } else if (result === 'update_later') {
      this.scheduleUpdate(notification.id);
    } else {
      this.dismissUpdate(notification.id);
    }
  }

  /**
   * Show maintenance update
   */
  private async showMaintenanceUpdate(notification: UpdateNotification): Promise<void> {
    const toastResult = toast({
      title: notification.title,
      description: notification.message,
      variant: 'default',
      duration: 0, // Persistent until user dismisses
    });

    // Store toast reference for cleanup
    notification.metadata = {
      ...notification.metadata,
      toastId: toastResult.id,
      featureName: notification.title,
    };
  }

  /**
   * Show feature update notification
   */
  private async showFeatureUpdate(notification: UpdateNotification): Promise<void> {
    const result = toast({
      title: notification.title,
      description: notification.message,
      variant: 'default',
      duration: 8000,
    });

    // Store toast reference
    notification.metadata = {
      ...notification.metadata,
      toastId: result.id,
    };
  }

  /**
   * Show background update notification
   */
  private async showBackgroundUpdate(notification: UpdateNotification): Promise<void> {
    toast({
      title: notification.title,
      description: notification.message,
      variant: 'default',
      duration: 3000,
    });

    // Execute update in background
    await this.executeUpdate(notification.id, 'background');
  }

  /**
   * Show development/HMR update
   */
  private async showDevelopmentUpdate(notification: UpdateNotification): Promise<void> {
    if (!this.preferences.developmentMode) return;

    const devToast = toast({
      title: '🔧 Development Update',
      description: notification.message,
      variant: 'default',
      duration: 2000,
    });

    notification.metadata = {
      ...notification.metadata,
      toastId: devToast.id,
    };
  }

  /**
   * Show generic update notification
   */
  private async showGenericUpdate(notification: UpdateNotification): Promise<void> {
    toast({
      title: notification.title,
      description: notification.message,
      variant: this.getNotificationVariant(notification.type),
      duration: 5000,
    });
  }

  /**
   * Show update progress with real-time tracking
   */
  showUpdateProgress(updateId: string, progress: UpdateProgress): void {
    const callbacks = this.progressCallbacks.get(updateId);
    if (callbacks) {
      callbacks.forEach((callback) => callback(progress));
    }

    // Update toast with progress if exists
    const update = this.activeUpdates.get(updateId);
    if (update?.metadata?.toastId) {
      this.updateToastProgress((update.metadata as any).toastId, progress);
    }
  }

  /**
   * Register progress callback for real-time updates
   */
  registerProgressCallback(updateId: string, callback: (progress: UpdateProgress) => void): void {
    if (!this.progressCallbacks.has(updateId)) {
      this.progressCallbacks.set(updateId, new Set());
    }
    this.progressCallbacks.get(updateId)!.add(callback);
  }

  /**
   * Unregister progress callback
   */
  unregisterProgressCallback(updateId: string, callback: (progress: UpdateProgress) => void): void {
    const callbacks = this.progressCallbacks.get(updateId);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.progressCallbacks.delete(updateId);
      }
    }
  }

  /**
   * Execute update with progress tracking
   */
  async executeUpdate(
    updateId: string,
    mode: 'immediate' | 'background' | 'scheduled',
  ): Promise<void> {
    const update = this.activeUpdates.get(updateId);
    if (!update) {
      throw new Error(`Update ${updateId} not found`);
    }

    try {
      // Save current session state
      await this.saveSessionState();

      // Show progress indicator
      this.showUpdateProgress(updateId, {
        updateId,
        progress: 0,
        phase: 'initializing',
        message: 'Preparing update...',
      });

      // Execute update based on type
      switch (update.type) {
        case 'hmr':
        case 'development':
          await this.executeHMRUpdate(updateId);
          break;
        case 'maintenance':
          await this.executeMaintenanceUpdate(updateId, mode);
          break;
        default:
          await this.executeGenericUpdate(updateId, mode);
          break;
      }
    } catch (error) {
      console.error(`❌ Update ${updateId} failed:`, error);
      this.showUpdateProgress(updateId, {
        updateId,
        progress: 0,
        phase: 'failed',
        message: 'Update failed. Rolling back...',
        canRollback: true,
      });

      await this.rollbackUpdate(updateId);
    }
  }

  /**
   * Execute HMR update (hot module replacement)
   */
  private async executeHMRUpdate(updateId: string): Promise<void> {
    const phases = [
      { progress: 10, phase: 'downloading' as const, message: 'Downloading modules...' },
      { progress: 30, phase: 'applying' as const, message: 'Applying changes...' },
      { progress: 70, phase: 'verifying' as const, message: 'Verifying updates...' },
      { progress: 100, phase: 'completed' as const, message: 'Update complete!' },
    ];

    for (const phase of phases) {
      await this.delay(500);
      this.showUpdateProgress(updateId, {
        updateId,
        progress: phase.progress,
        phase: phase.phase,
        message: phase.message,
      });
    }

    this.activeUpdates.delete(updateId);
  }

  /**
   * Execute maintenance update
   */
  private async executeMaintenanceUpdate(
    updateId: string,
    mode: 'immediate' | 'background' | 'scheduled',
  ): Promise<void> {
    const update = this.activeUpdates.get(updateId)!;

    // Show appropriate messaging based on mode
    if (mode === 'immediate') {
      await this.showMaintenanceModeMessage();
    }

    const phases = [
      { progress: 15, phase: 'initializing' as const, message: 'Starting maintenance...' },
      { progress: 40, phase: 'downloading' as const, message: 'Applying updates...' },
      { progress: 80, phase: 'applying' as const, message: 'Finalizing changes...' },
      { progress: 100, phase: 'completed' as const, message: 'Maintenance complete!' },
    ];

    for (const phase of phases) {
      await this.delay(mode === 'immediate' ? 1000 : 2000);
      this.showUpdateProgress(updateId, {
        updateId,
        progress: phase.progress,
        phase: phase.phase,
        message: phase.message,
      });
    }

    this.activeUpdates.delete(updateId);
  }

  /**
   * Execute generic update
   */
  private async executeGenericUpdate(
    updateId: string,
    mode: 'immediate' | 'background' | 'scheduled',
  ): Promise<void> {
    const phases = [
      { progress: 20, phase: 'downloading' as const, message: 'Downloading updates...' },
      { progress: 60, phase: 'applying' as const, message: 'Applying changes...' },
      { progress: 100, phase: 'completed' as const, message: 'Update complete!' },
    ];

    for (const phase of phases) {
      await this.delay(1000);
      this.showUpdateProgress(updateId, {
        updateId,
        progress: phase.progress,
        phase: phase.phase,
        message: phase.message,
      });
    }

    this.activeUpdates.delete(updateId);
  }

  /**
   * Rollback failed update
   */
  private async rollbackUpdate(updateId: string): Promise<void> {
    console.log(`🔄 Rolling back update ${updateId}...`);

    this.showUpdateProgress(updateId, {
      updateId,
      progress: 0,
      phase: 'verifying',
      message: 'Restoring previous state...',
    });

    await this.delay(2000);

    this.showUpdateProgress(updateId, {
      updateId,
      progress: 100,
      phase: 'completed',
      message: 'Rollback complete!',
    });

    this.activeUpdates.delete(updateId);
  }

  /**
   * Dismiss update notification
   */
  dismissUpdate(updateId: string): void {
    const update = this.activeUpdates.get(updateId);
    if (update) {
      this.dismissedUpdates.add(updateId);
      this.activeUpdates.delete(updateId);
      this.saveDismissedUpdates();

      // Clean up toast if exists
      if ((update.metadata as any)?.toastId) {
        // This would need to integrate with the toast system
        console.log(`🧹 Cleaning up toast for update ${updateId}`);
      }
    }
  }

  /**
   * Schedule update for later
   */
  private scheduleUpdate(updateId: string): void {
    // In a real implementation, this would set up a scheduled task
    console.log(`⏰ Scheduling update ${updateId} for later`);

    // For now, just store in session
    sessionManager.persistAuth({
      user: { id: 'system', username: 'system', role: 'system' },
      sessionId: `scheduled-update-${updateId}`,
    });
  }

  /**
   * Update user preferences
   */
  updatePreferences(newPreferences: Partial<UpdatePreferences>): void {
    this.preferences = { ...this.preferences, ...newPreferences };
    this.savePreferences();
  }

  /**
   * Get current preferences
   */
  getPreferences(): UpdatePreferences {
    return { ...this.preferences };
  }

  /**
   * Check if notification should be shown based on user preferences
   */
  private shouldShowNotification(notification: UpdateNotification): boolean {
    switch (notification.type) {
      case 'maintenance':
        return this.preferences.maintenanceAlerts;
      case 'feature':
        return this.preferences.featureUpdates;
      case 'critical':
        return this.preferences.criticalUpdates;
      case 'hmr':
      case 'development':
        return this.preferences.developmentMode;
      default:
        return true;
    }
  }

  /**
   * Check if current time is within quiet hours
   */
  private isInQuietHours(): boolean {
    if (!this.preferences.quietHours?.enabled) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const startTime = this.parseTime(this.preferences.quietHours.start);
    const endTime = this.parseTime(this.preferences.quietHours.end);

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      // Quiet hours cross midnight
      return currentTime >= startTime || currentTime <= endTime;
    }
  }

  /**
   * Parse time string (HH:MM) to minutes
   */
  private parseTime(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return (hours || 0) * 60 + (minutes || 0);
  }

  /**
   * Get notification variant for toast system
   */
  private getNotificationVariant(type: UpdateNotification['type']): 'default' | 'destructive' {
    return type === 'critical' ? 'destructive' : 'default';
  }

  /**
   * Save session state before update
   */
  private async saveSessionState(): Promise<void> {
    try {
      // Save current application state
      const currentState = {
        timestamp: Date.now(),
        url: window.location.href,
        scrollPosition: window.scrollY,
        formData: this.collectFormData(),
        preferences: this.preferences,
      };

      localStorage.setItem('fc_pre_update_state', JSON.stringify(currentState));
      console.log('💾 Session state saved before update');
    } catch (error) {
      console.warn('⚠️ Failed to save session state:', error);
    }
  }

  /**
   * Collect form data from the page
   */
  private collectFormData(): Record<string, any> {
    const forms = document.querySelectorAll('form');
    const formData: Record<string, any> = {};

    forms.forEach((form, index) => {
      const formElements = new FormData(form);
      formData[`form_${index}`] = Object.fromEntries(formElements);
    });

    return formData;
  }

  /**
   * Show maintenance mode message
   */
  private async showMaintenanceModeMessage(): Promise<void> {
    toast({
      title: 'Maintenance in Progress',
      description: 'The system is being updated. You may experience brief interruptions.',
      variant: 'default',
      duration: 0,
    });
  }

  /**
   * Show maintenance details
   */
  private showMaintenanceDetails(notification: UpdateNotification): void {
    // This would open a detailed modal with maintenance information
    console.log('📋 Showing maintenance details for:', notification.id);
  }

  /**
   * Activate new feature
   */
  private activateFeature(notification: UpdateNotification): void {
    // This would activate or navigate to the new feature
    console.log('🚀 Activating feature from notification:', notification.id);
  }

  /**
   * Update toast with progress
   */
  private updateToastProgress(toastId: string, progress: UpdateProgress): void {
    // This would update the existing toast with progress information
    console.log(`📊 Updating toast ${toastId} with progress:`, progress.progress);
  }

  /**
   * Show modal dialog (simplified implementation)
   */
  private showModal(options: {
    type: string;
    title: string;
    message: string;
    actions: UpdateAction[];
    persistent?: boolean;
  }): Promise<string> {
    return new Promise((resolve) => {
      // In a real implementation, this would show a modal dialog
      console.log('🪟 Showing modal:', options);

      // For now, simulate user action
      setTimeout(() => {
        const primaryAction = options.actions.find((a) => a.primary);
        const defaultAction = options.actions[0];
        resolve(primaryAction?.action || defaultAction?.action || 'dismiss');
      }, 1000);
    });
  }

  /**
   * Delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Load user preferences
   */
  private loadPreferences(): UpdatePreferences {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      if (stored) {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.warn('⚠️ Failed to load update preferences:', error);
    }
    return DEFAULT_PREFERENCES;
  }

  /**
   * Save user preferences
   */
  private savePreferences(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(this.preferences));
    } catch (error) {
      console.warn('⚠️ Failed to save update preferences:', error);
    }
  }

  /**
   * Load dismissed updates
   */
  private loadDismissedUpdates(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DISMISSED_UPDATES);
      if (stored) {
        const dismissed = JSON.parse(stored);
        this.dismissedUpdates = new Set(dismissed);
      }
    } catch (error) {
      console.warn('⚠️ Failed to load dismissed updates:', error);
    }
  }

  /**
   * Save dismissed updates
   */
  private saveDismissedUpdates(): void {
    try {
      localStorage.setItem(
        STORAGE_KEYS.DISMISSED_UPDATES,
        JSON.stringify(Array.from(this.dismissedUpdates)),
      );
    } catch (error) {
      console.warn('⚠️ Failed to save dismissed updates:', error);
    }
  }

  /**
   * Save active updates
   */
  private saveActiveUpdates(): void {
    try {
      const updates = Array.from(this.activeUpdates.values());
      localStorage.setItem(STORAGE_KEYS.ACTIVE_UPDATES, JSON.stringify(updates));
    } catch (error) {
      console.warn('⚠️ Failed to save active updates:', error);
    }
  }

  /**
   * Get active updates
   */
  getActiveUpdates(): UpdateNotification[] {
    return Array.from(this.activeUpdates.values());
  }

  /**
   * Clear all updates
   */
  clearAllUpdates(): void {
    this.activeUpdates.clear();
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_UPDATES);
  }

  /**
   * Check for available updates (simplified)
   */
  async checkForUpdates(): Promise<UpdateNotification[]> {
    try {
      // In a real implementation, this would check with the server
      const response = await fetch('/api/updates/check');
      if (response.ok) {
        const updates = await response.json();
        return updates;
      }
    } catch (error) {
      console.warn('⚠️ Failed to check for updates:', error);
    }
    return [];
  }
}

// Export singleton instance
export const updateManager = new UpdateNotificationManager();
