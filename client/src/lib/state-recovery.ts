import React from 'react';

/**
 * State Backup and Recovery System
 * 
 * Provides comprehensive state management that survives:
 * - Hot reloads and development updates
 * - Page refreshes and browser crashes
 * - Network interruptions
 * - Application errors
 */

import { QueryClient } from '@tanstack/react-query';

// Types for state management
export interface AppState {
  // Navigation state
  currentRoute: string;
  routeParams: Record<string, string>;
  scrollPosition: { x: number; y: number };
  
  // UI state
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  modalOpen: string | null;
  notifications: Array<{
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    timestamp: number;
  }>;
  
  // Form states
  forms: Record<string, {
    data: Record<string, any>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    isValid: boolean;
    lastModified: number;
  }>;
  
  // User preferences
  preferences: Record<string, any>;
  
  // Application-specific state
  calculations: Record<string, any>;
  searchFilters: Record<string, any>;
  pagination: Record<string, { page: number; pageSize: number }>;
  
  // Metadata
  version: string;
  lastBackup: number;
  backupId: string;
}

export interface StateBackup {
  id: string;
  timestamp: number;
  state: AppState;
  size: number;
  checksum: string;
  version: string;
}

export interface RecoveryOptions {
  includeForms: boolean;
  includeNavigation: boolean;
  includePreferences: boolean;
  includeUIState: boolean;
  maxBackups: number;
  compressionEnabled: boolean;
  autoBackup: boolean;
  backupInterval: number; // milliseconds
  version?: string;
}

const DEFAULT_OPTIONS: RecoveryOptions = {
  includeForms: true,
  includeNavigation: true,
  includePreferences: true,
  includeUIState: true,
  maxBackups: 10,
  compressionEnabled: true,
  autoBackup: true,
  backupInterval: 30000, // 30 seconds
};

const STORAGE_KEYS = {
  STATE_BACKUPS: 'fc_state_backups',
  CURRENT_STATE: 'fc_current_state',
  STATE_VERSION: 'fc_state_version',
  LAST_BACKUP: 'fc_last_backup',
};

// Compression utilities (simplified)
class SimpleCompression {
  static compress(data: string): string {
    try {
      // Simple base64 compression - in production use proper compression
      return btoa(unescape(encodeURIComponent(data)));
    } catch {
      return data;
    }
  }

  static decompress(compressed: string): string {
    try {
      return decodeURIComponent(escape(atob(compressed)));
    } catch {
      return compressed;
    }
  }

  static calculateChecksum(data: string): string {
    // Simple checksum calculation
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }
}

/**
 * State Manager for backup and recovery
 */
export class StateManager {
  private options: RecoveryOptions;
  private backupTimer?: NodeJS.Timeout;
  private currentState: Partial<AppState> = {};
  private backupQueue: StateBackup[] = [];
  private boundPopstateHandler: () => void;
  private boundBeforeunloadHandler: () => void;
  private boundVisibilityHandler: () => void;

  constructor(options: Partial<RecoveryOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.boundPopstateHandler = () => {
      this.updateState({
        currentRoute: window.location.pathname,
        routeParams: this.extractRouteParams(window.location.pathname),
      });
    };
    this.boundBeforeunloadHandler = () => this.emergencyBackup();
    this.boundVisibilityHandler = () => {
      if (document.hidden) this.scheduleBackup();
    };
    this.initializeState();
    this.setupEventListeners();
    this.scheduleAutoBackup();
  }

  /**
   * Initialize state from storage with page reload detection
   */
  private async initializeState(): Promise<void> {
    try {
      // Check if this is a page reload vs fresh load
      const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      const isPageReload = navigationEntries.length > 0 && 
                           navigationEntries[0]?.type === 'reload';

      if (isPageReload) {
        console.log('🔄 Page reload detected, prioritizing state recovery');
      }

      // Try emergency backup first (for crashes and sudden reloads)
      const emergencyBackup = sessionStorage.getItem('fc_emergency_backup');
      if (emergencyBackup) {
        try {
          const decompressed = this.options.compressionEnabled 
            ? SimpleCompression.decompress(emergencyBackup)
            : emergencyBackup;
          const state = JSON.parse(decompressed);
          this.currentState = state;
          console.log('🆘 State recovered from emergency backup');
          sessionStorage.removeItem('fc_emergency_backup');
          return;
        } catch (emergencyError) {
          console.warn('Emergency backup corrupted:', emergencyError);
        }
      }

      // Try regular state backup
      const savedState = localStorage.getItem(STORAGE_KEYS.CURRENT_STATE);
      if (savedState) {
        const decompressed = this.options.compressionEnabled 
          ? SimpleCompression.decompress(savedState)
          : savedState;
        const parsedState = JSON.parse(decompressed);
        
        // For reloads, merge with current page state
        if (isPageReload) {
          const currentPageState = this.getCurrentPageState();
          this.currentState = {
            ...parsedState,
            currentRoute: currentPageState.currentRoute,
            routeParams: currentPageState.routeParams,
            scrollPosition: currentPageState.scrollPosition,
          };
        } else {
          this.currentState = parsedState;
        }
        
        console.log('💾 State initialized from storage');
      } else {
        // Initialize fresh state
        this.currentState = this.getInitialState();
      }
    } catch (error) {
      console.error('❌ Failed to initialize state:', error);
      this.currentState = this.getInitialState();
    }
  }

  /**
   * Update application state
   */
  updateState(partialState: Partial<AppState>): void {
    this.currentState = {
      ...this.currentState,
      ...partialState,
      lastBackup: Date.now(),
      version: this.options.version || '1.0.0',
    };

    // Debounced backup
    this.scheduleBackup();
  }

  /**
   * Get current state
   */
  getState(): Partial<AppState> {
    return { ...this.currentState };
  }

  /**
   * Backup current state
   */
  async backupState(state?: Partial<AppState>): Promise<string> {
    try {
      const stateToBackup = state || this.currentState;
      const backup: StateBackup = {
        id: this.generateBackupId(),
        timestamp: Date.now(),
        state: stateToBackup as AppState,
        size: JSON.stringify(stateToBackup).length,
        checksum: SimpleCompression.calculateChecksum(JSON.stringify(stateToBackup)),
        version: this.options.version || '1.0.0',
      };

      // Store backup
      await this.storeBackup(backup);
      
      // Update current state
      this.currentState = stateToBackup;
      
      console.log('💾 State backed up successfully');
      return backup.id;
    } catch (error) {
      console.error('❌ Failed to backup state:', error);
      throw error;
    }
  }

  /**
   * Recover state from backup
   */
  async recoverState(options: {
    backupId?: string;
    timestamp?: number;
    fallbackToLatest?: boolean;
  } = {}): Promise<Partial<AppState> | null> {
    try {
      let backup: StateBackup | null = null;

      if (options.backupId) {
        backup = await this.getBackupById(options.backupId);
      } else if (options.timestamp) {
        backup = await this.getBackupByTimestamp(options.timestamp);
      } else if (options.fallbackToLatest !== false) {
        backup = await this.getLatestBackup();
      }

      if (!backup) {
        console.warn('⚠️ No suitable backup found');
        return null;
      }

      // Validate backup integrity
      const isValid = await this.validateBackup(backup);
      if (!isValid) {
        console.error('❌ Backup validation failed');
        return null;
      }

      // Apply backup
      this.currentState = backup.state;
      await this.persistCurrentState();
      
      console.log('✅ State recovered successfully');
      return backup.state;
    } catch (error) {
      console.error('❌ Failed to recover state:', error);
      return null;
    }
  }

/**
   * Get available backups
   */
  async getAvailableBackups(): Promise<StateBackup[]> {
    try {
      const backupsStr = localStorage.getItem(STORAGE_KEYS.STATE_BACKUPS);
      if (!backupsStr) return [];

      const backups = JSON.parse(backupsStr) as StateBackup[];
      return Array.isArray(backups) ? backups.sort((a, b) => b.timestamp - a.timestamp) : [];
    } catch (error) {
      console.error('❌ Failed to get available backups:', error);
      return [];
    }
  }

  /**
   * Delete backup
   */
  async deleteBackup(backupId: string): Promise<boolean> {
    try {
      const backups = await this.getAvailableBackups();
      const filtered = backups.filter(b => b.id !== backupId);
      
      await this.storeBackups(filtered);
      console.log(`🗑️ Backup ${backupId} deleted`);
      return true;
    } catch (error) {
      console.error('❌ Failed to delete backup:', error);
      return false;
    }
  }

  /**
   * Clear all backups
   */
  async clearAllBackups(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEYS.STATE_BACKUPS);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_STATE);
      localStorage.removeItem(STORAGE_KEYS.LAST_BACKUP);
      
      this.currentState = {};
      this.backupQueue = [];
      
      console.log('🧹 All backups cleared');
    } catch (error) {
      console.error('❌ Failed to clear backups:', error);
    }
  }

  /**
   * Get state size information
   */
  async getStateSize(): Promise<{ current: number; backups: number; total: number }> {
    try {
      const currentSize = JSON.stringify(this.currentState).length;
      const backups = await this.getAvailableBackups();
      const backupsSize = backups.reduce((sum, backup) => sum + backup.size, 0);
      
      return {
        current: currentSize,
        backups: backupsSize,
        total: currentSize + backupsSize,
      };
    } catch (error) {
      console.error('❌ Failed to calculate state size:', error);
      return { current: 0, backups: 0, total: 0 };
    }
  }

  /**
   * Setup event listeners for state changes
   */
  private setupEventListeners(): void {
    window.addEventListener('popstate', this.boundPopstateHandler);
    window.addEventListener('beforeunload', this.boundBeforeunloadHandler);
    document.addEventListener('visibilitychange', this.boundVisibilityHandler);
  }

  /**
   * Schedule automatic backup
   */
  private scheduleAutoBackup(): void {
    if (!this.options.autoBackup) return;

    this.backupTimer = setInterval(() => {
      this.performAutoBackup();
    }, this.options.backupInterval);
  }

  /**
   * Perform automatic backup
   */
  private async performAutoBackup(): Promise<void> {
    try {
      await this.backupState();
    } catch (error) {
      console.error('❌ Auto backup failed:', error);
    }
  }

  /**
   * Schedule backup (debounced)
   */
  private scheduleBackup(): void {
    // Clear existing timer
    if (this.backupTimer) {
      clearTimeout(this.backupTimer);
    }

    // Schedule new backup
    this.backupTimer = setTimeout(() => {
      this.performAutoBackup();
    }, 5000); // 5 second debounce
  }

  /**
   * Emergency backup before unload
   */
  private emergencyBackup(): void {
    try {
      const data = JSON.stringify(this.currentState);
      const compressed = this.options.compressionEnabled 
        ? SimpleCompression.compress(data)
        : data;
      
      sessionStorage.setItem('fc_emergency_backup', compressed);
      localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, Date.now().toString());
    } catch (error) {
      console.error('❌ Emergency backup failed:', error);
    }
  }

  /**
   * Store backup in localStorage
   */
  private async storeBackup(backup: StateBackup): Promise<void> {
    try {
      const backups = await this.getAvailableBackups();
      
      // Add new backup
      backups.unshift(backup);
      
      // Limit number of backups
      const limited = backups.slice(0, this.options.maxBackups);
      
      await this.storeBackups(limited);
      localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, backup.timestamp.toString());
    } catch (error) {
      console.error('Store backup failed:', error);
      throw error;
    }
  }

  /**
   * Store multiple backups
   */
  private async storeBackups(backups: StateBackup[]): Promise<void> {
    if (!backups || backups.length === 0) {
      return;
    }
    
    try {
      const serialized = JSON.stringify(backups);
      const compressed = this.options.compressionEnabled 
        ? SimpleCompression.compress(serialized)
        : serialized;
      
      localStorage.setItem(STORAGE_KEYS.STATE_BACKUPS, compressed);
    } catch (error) {
      console.error('❌ Failed to store backups:', error);
      
      // If storage is full, try to remove oldest backups
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        await this.handleStorageOverflow();
      }
    }
  }

  /**
   * Handle storage overflow
   */
  private async handleStorageOverflow(): Promise<void> {
    console.log('🔄 Handling storage overflow...');
    
    try {
      // Remove oldest backups until we have space
      const backups = await this.getAvailableBackups();
      const sorted = backups.sort((a, b) => b.timestamp - a.timestamp);
      
      while (sorted.length > 2) { // Keep at least 2 backups
        sorted.pop();
        
        if (!sorted || sorted.length === 0) {
          break;
        }
        
        const serialized = JSON.stringify(sorted);
        const compressed = this.options.compressionEnabled 
          ? SimpleCompression.compress(serialized)
          : serialized;
        
        try {
          localStorage.setItem(STORAGE_KEYS.STATE_BACKUPS, compressed);
          break; // Success, exit loop
        } catch {
          continue; // Still too big, remove another
        }
      }
    } catch (error) {
      console.error('❌ Failed to handle storage overflow:', error);
    }
  }

  /**
   * Persist current state
   */
  private async persistCurrentState(): Promise<void> {
    try {
      const data = JSON.stringify(this.currentState);
      const compressed = this.options.compressionEnabled 
        ? SimpleCompression.compress(data)
        : data;
      
      localStorage.setItem(STORAGE_KEYS.CURRENT_STATE, compressed);
      localStorage.setItem(STORAGE_KEYS.STATE_VERSION, this.options.version || '1.0.0');
    } catch (error) {
      console.error('❌ Failed to persist current state:', error);
    }
  }

  /**
   * Get backup by ID
   */
  private async getBackupById(id: string): Promise<StateBackup | null> {
    const backups = await this.getAvailableBackups();
    const found = backups?.find(b => b.id === id);
    return found || null;
  }

  /**
   * Get backup by timestamp (closest match)
   */
  private async getBackupByTimestamp(timestamp: number): Promise<StateBackup | null> {
    const backups = await this.getAvailableBackups();
    
    if (!backups || backups.length === 0) {
      return null;
    }
    
    let closest = backups[0]!;
    let minDiff = Math.abs(backups[0]!.timestamp - timestamp);
    
    for (const backup of backups) {
      const diff = Math.abs(backup.timestamp - timestamp);
      if (diff < minDiff) {
        minDiff = diff;
        closest = backup;
      }
    }
    
    return closest || null;
  }

  /**
   * Get latest backup
   */
  private async getLatestBackup(): Promise<StateBackup | null> {
    const backups = await this.getAvailableBackups();
    return (backups && backups.length > 0) ? backups[0] ?? null : null;
  }

  /**
   * Validate backup integrity
   */
  private async validateBackup(backup: StateBackup): Promise<boolean> {
    try {
      // Check required fields
      if (!backup.id || !backup.timestamp || !backup.state) {
        return false;
      }
      
      // Check checksum
      const stateData = JSON.stringify(backup.state);
      const calculatedChecksum = SimpleCompression.calculateChecksum(stateData);
      if (calculatedChecksum !== backup.checksum) {
        console.warn('⚠️ Backup checksum mismatch');
        return false;
      }
      
      // Check if backup is not too old (7 days)
      const maxAge = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - backup.timestamp > maxAge) {
        console.warn('⚠️ Backup is too old');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('❌ Backup validation error:', error);
      return false;
    }
  }

  /**
   * Generate unique backup ID
   */
  private generateBackupId(): string {
    return `backup_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Get current page state for recovery
   */
  private getCurrentPageState(): Partial<AppState> {
    return {
      currentRoute: window.location.pathname,
      routeParams: {},
      scrollPosition: {
        x: window.pageXOffset || document.documentElement.scrollLeft || 0,
        y: window.pageYOffset || document.documentElement.scrollTop || 0,
      },
    };
  }

  /**
   * Get initial state for fresh loads
   */
  private getInitialState(): Partial<AppState> {
    return {
      currentRoute: window.location.pathname,
      routeParams: {},
      scrollPosition: { x: 0, y: 0 },
      theme: 'system',
      sidebarCollapsed: false,
      modalOpen: null,
      notifications: [],
      forms: {},
      preferences: {},
      calculations: {},
      searchFilters: {},
      pagination: {},
      version: this.options.version || '1.0.0',
      lastBackup: Date.now(),
      backupId: this.generateBackupId(),
    };
  }

  /**
   * Extract route parameters from path
   */
  private extractRouteParams(path: string): Record<string, string> {
    // Simple parameter extraction - enhance as needed
    const params: Record<string, string> = {};
    
    try {
      // Extract numeric IDs from path
      const matches = path?.match(/\/(\d+)/g) || [];
      if (matches) {
        matches.forEach((match: string, index: number) => {
          params[`id${index + 1}`] = match?.slice(1) || '';
        });
      }
    } catch (error) {
      console.warn('Route parameter extraction failed:', error);
    }
    
    return params;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.backupTimer) {
      clearTimeout(this.backupTimer);
    }
    window.removeEventListener('popstate', this.boundPopstateHandler);
    window.removeEventListener('beforeunload', this.boundBeforeunloadHandler);
    document.removeEventListener('visibilitychange', this.boundVisibilityHandler);
  }
}

/**
 * State Recovery Hook for React components
 */
export function useStateRecovery(queryClient?: QueryClient) {
  const stateManager = React.useMemo(() => new StateManager(), []);
  
  const [isRecovering, setIsRecovering] = React.useState(false);
  const [recoveredState, setRecoveredState] = React.useState<Partial<AppState> | null>(null);

  React.useEffect(() => {
    const performRecovery = async () => {
      setIsRecovering(true);
      try {
        const emergencyBackup = sessionStorage.getItem('fc_emergency_backup');
        if (emergencyBackup) {
          const decompressed = SimpleCompression.decompress(emergencyBackup);
          const state = JSON.parse(decompressed);
          setRecoveredState(state);
          sessionStorage.removeItem('fc_emergency_backup');
        } else {
          const state = await stateManager.recoverState({ fallbackToLatest: true });
          setRecoveredState(state);
        }
      } catch (error) {
        console.error('❌ State recovery failed:', error);
      } finally {
        setIsRecovering(false);
      }
    };

    performRecovery();

    return () => {
      stateManager.destroy();
    };
  }, [stateManager]);

  return {
    stateManager,
    isRecovering,
    recoveredState,
    backupState: stateManager.backupState.bind(stateManager),
    recoverState: stateManager.recoverState.bind(stateManager),
  };
}

// Export singleton instance
export const stateManager = new StateManager();
