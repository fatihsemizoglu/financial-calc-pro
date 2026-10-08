import path from 'path';
import { EventEmitter } from 'events';
import chokidar from 'chokidar';
import { nanoid } from 'nanoid';
import { createRequire } from 'module';

import { logger } from './logger.js';

const require = createRequire(import.meta.url);

// Types for hot reload system
export interface HotReloadEvent {
  id: string;
  type: 'file-change' | 'reload-start' | 'reload-success' | 'reload-error' | 'session-persist';
  filePath?: string;
  timestamp: number;
  duration?: number;
  error?: string;
}

export interface ModuleCache {
  [modulePath: string]: {
    exports: any;
    lastModified: number;
    dependencies: string[];
  };
}

export interface ReloadContext {
  affectedModules: string[];
  preservedState: Map<string, any>;
  startTime: number;
  eventId: string;
}

export class HotReloadOrchestrator extends EventEmitter {
  private watcher: ReturnType<typeof chokidar.watch> | null = null;
  private moduleCache: ModuleCache = {};
  private isReloading = false;
  private reloadQueue: string[] = [];
  private preservedConnections = new Map<string, any>();
  private sessionState = new Map<string, any>();
  private reloadStats = {
    totalReloads: 0,
    successfulReloads: 0,
    failedReloads: 0,
    averageReloadTime: 0,
    lastReloadTime: 0,
  };

  // DISABLED: Hot reload watcher disabled to prevent random page refreshes
  // Use Vite's built-in HMR instead
  private readonly watchPaths: string[] = [];

  // Patterns that trigger different types of reloads
  private readonly reloadPatterns = {
    routes: [/server\/routes\.ts$/, /server\/.*routes.*\.ts$/],
    storage: [/server\/storage\/.*\.ts$/],
    middleware: [/server\/lib\/.*middleware.*\.ts$/, /server\/app\.ts$/],
    config: [/server\/lib\/.*\.ts$/, /server\/config\/.*\.ts$/],
    batch: [/.*/], // For batched changes
    all: [/.*/],
  };

  constructor() {
    super();
    this.initializeWatcher();
    this.setupCleanupHandlers();
  }

  private initializeWatcher() {
    logger.info('🔄 Initializing hot reload watcher...');

    const watchOptions = {
      ignored: [
        '**/node_modules/**',
        '**/dist/**',
        '**/.git/**',
        '**/*.d.ts',
        '**/*.map',
        '**/.DS_Store',
      ],
      ignoreInitial: true,
      persistent: true,
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 100,
      },
    } as Parameters<typeof chokidar.watch>[1];

    try {
      this.watcher = chokidar.watch(this.watchPaths, watchOptions);

      this.watcher
        .on('add', (filePath) => this.handleFileChange(filePath, 'add'))
        .on('change', (filePath) => this.handleFileChange(filePath, 'change'))
        .on('unlink', (filePath) => this.handleFileChange(filePath, 'unlink'))
        .on('error', (error: unknown) => this.handleWatcherError(error as Error))
        .on('ready', () => {
          logger.info('✅ Hot reload watcher ready');
          this.emit('ready');
        });
    } catch (error) {
      logger.error('❌ Failed to initialize hot reload watcher:', error);
      this.emit('error', error);
    }
  }

  private handleFileChange(filePath: string, event: string) {
    const eventId = nanoid();
    const timestamp = Date.now();

    logger.info(`📝 File ${event}: ${filePath}`);

    // Determine reload type based on file path
    const reloadType = this.determineReloadType(filePath);

    // Check if this is a critical file that needs immediate reload
    if (this.isCriticalFile(filePath)) {
      this.queueReload(filePath, reloadType, { id: eventId, timestamp });
    } else {
      // Batch non-critical changes
      this.batchFileChange(filePath, reloadType, { id: eventId, timestamp });
    }
  }

  private determineReloadType(filePath: string): keyof typeof this.reloadPatterns {
    for (const [type, patterns] of Object.entries(this.reloadPatterns)) {
      if (patterns.some((pattern) => pattern.test(filePath))) {
        return type as keyof typeof this.reloadPatterns;
      }
    }
    return 'all';
  }

  private isCriticalFile(filePath: string): boolean {
    const criticalPatterns = [
      /server\/app\.ts$/,
      /server\/routes\.ts$/,
      /server\/index-dev\.ts$/,
      /server\/lib\/authMiddleware\.ts$/,
    ];
    return criticalPatterns.some((pattern) => pattern.test(filePath));
  }

  private batchFileChange(
    filePath: string,
    reloadType: keyof typeof this.reloadPatterns,
    event: any,
  ) {
    // Add to queue if not already present
    if (!this.reloadQueue.includes(filePath)) {
      this.reloadQueue.push(filePath);

      // Batch processing with debounce
      setTimeout(() => {
        this.processBatch(event);
      }, 500); // 500ms debounce
    }
  }

  private async processBatch(event: any) {
    if (this.reloadQueue.length === 0) return;

    const files = [...this.reloadQueue];
    this.reloadQueue = [];

    const affectedModules = files.map((file) => this.getModulePath(file));

    const reloadContext: ReloadContext = {
      affectedModules,
      preservedState: this.captureState(files),
      startTime: Date.now(),
      eventId: event.id,
    };

    await this.executeHotReload('batch', reloadContext, event);
  }

  private queueReload(filePath: string, reloadType: keyof typeof this.reloadPatterns, event: any) {
    const affectedModules = [this.getModulePath(filePath)];

    const reloadContext: ReloadContext = {
      affectedModules,
      preservedState: this.captureState([filePath]),
      startTime: Date.now(),
      eventId: event.id,
    };

    this.executeHotReload(reloadType, reloadContext, event);
  }

  private getModulePath(filePath: string): string {
    // Convert file path to module path
    const relativePath = path.relative(process.cwd(), filePath);
    return './' + relativePath.replace(/\\/g, '/').replace(/\.ts$/, '');
  }

  private captureState(affectedFiles: string[]): Map<string, any> {
    const state = new Map<string, any>();

    try {
      // Preserve database connections
      this.preservedConnections.forEach((conn, key) => {
        if (!this.isConnectionAffected(key, affectedFiles)) {
          state.set(`connection:${key}`, conn);
        }
      });

      // Preserve Express app instance
      if (global.app) {
        state.set('express:app', global.app);
      }

      // Preserve storage instance
      if (global.storage) {
        state.set('storage:instance', global.storage);
      }

      // Preserve WebSocket server
      if (global.wss) {
        state.set('websocket:server', global.wss);
      }

      logger.info('📦 State captured:', {
        connections: Array.from(this.preservedConnections.keys()).length,
        express: !!global.app,
        storage: !!global.storage,
        websocket: !!global.wss,
      });
    } catch (error) {
      logger.warn('⚠️ Failed to capture state:', error);
    }

    return state;
  }

  private isConnectionAffected(connectionKey: string, affectedFiles: string[]): boolean {
    // Check if any affected files would impact this connection
    const connectionPatterns = [/server\/database\.ts$/];

    return affectedFiles.some((file) => connectionPatterns.some((pattern) => pattern.test(file)));
  }

  private async executeHotReload(
    reloadType: keyof typeof this.reloadPatterns,
    context: ReloadContext,
    event: any,
  ) {
    if (this.isReloading) {
      logger.info('⏳ Hot reload already in progress, queuing...');
      return;
    }

    this.isReloading = true;
    const startTime = Date.now();

    logger.info(`🔥 Starting hot reload (${reloadType}):`, {
      affectedModules: context.affectedModules.length,
      eventId: event.id,
    });

    this.emit('reload-start', {
      ...event,
      type: 'reload-start',
      reloadType,
      affectedModules: context.affectedModules,
    } as HotReloadEvent);

    try {
      // Phase 1: Prepare for reload
      await this.prepareForReload(context);

      // Phase 2: Execute reload based on type
      await this.executeReload(reloadType, context);

      // Phase 3: Restore state
      await this.restoreState(context);

      // Phase 4: Verify reload
      await this.verifyReload(context);

      const duration = Date.now() - startTime;
      this.updateReloadStats(true, duration);

      logger.info(`✅ Hot reload completed in ${duration}ms`);

      this.emit('reload-success', {
        ...event,
        type: 'reload-success',
        duration,
        reloadType,
      } as HotReloadEvent);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.updateReloadStats(false, duration);

      logger.error(`❌ Hot reload failed after ${duration}ms:`, error);

      this.emit('reload-error', {
        ...event,
        type: 'reload-error',
        duration,
        error: error instanceof Error ? error.message : String(error),
      } as HotReloadEvent);

      // Attempt rollback
      await this.attemptRollback(context);
    } finally {
      this.isReloading = false;
    }
  }

  private async prepareForReload(context: ReloadContext) {
    logger.info('🔧 Preparing for hot reload...');

    // Clear module cache for affected modules
    context.affectedModules.forEach((modulePath) => {
      delete this.moduleCache[modulePath];

      // Clear from Node.js require cache
      const resolvedPath = this.resolveModulePath(modulePath);
      if (resolvedPath && require.cache[resolvedPath]) {
        delete require.cache[resolvedPath];
      }
    });

    // Preserve critical state
    if (context.affectedModules.includes('./server/app')) {
      this.preserveExpressInstance();
    }

    if (context.affectedModules.some((m) => m.includes('./server/storage'))) {
      this.preserveStorageState();
    }
  }

  private async executeReload(
    reloadType: keyof typeof this.reloadPatterns,
    context: ReloadContext,
  ) {
    logger.info(`⚡ Executing ${reloadType} reload...`);

    switch (reloadType) {
      case 'routes':
        await this.reloadRoutes(context);
        break;
      case 'storage':
        await this.reloadStorage(context);
        break;
      case 'middleware':
        await this.reloadMiddleware(context);
        break;
      case 'config':
        await this.reloadConfig(context);
        break;
      default:
        await this.reloadAll(context);
    }
  }

  private async reloadRoutes(_context: ReloadContext) {
    try {
      // Reload routes module
      const routesModule = await this.loadModule('./server/routes');
      if (routesModule && routesModule.registerRoutes) {
        // Re-register routes without restarting server
        logger.info('🔄 Reloading routes...');
        // This would need to be implemented in the routes module
      }
    } catch (error) {
      logger.error('❌ Failed to reload routes:', error);
      throw error;
    }
  }

  private async reloadStorage(_context: ReloadContext) {
    try {
      // Reload storage modules
      logger.info('🔄 Reloading storage modules...');

      // Clear storage cache and re-initialize
      const storageModule = await this.loadModule('./server/storage');
      if (storageModule && storageModule.storageReady) {
        await storageModule.storageReady;
      }
    } catch (error) {
      logger.error('❌ Failed to reload storage:', error);
      throw error;
    }
  }

  private async reloadMiddleware(_context: ReloadContext) {
    try {
      logger.info('🔄 Reloading middleware...');
      // Reload middleware and app configuration
      const appModule = await this.loadModule('./server/app');
      if (appModule && appModule.app) {
        // Reconfigure middleware if needed
      }
    } catch (error) {
      logger.error('❌ Failed to reload middleware:', error);
      throw error;
    }
  }

  private async reloadConfig(_context: ReloadContext) {
    try {
      logger.info('🔄 Reloading configuration...');
      // Reload configuration modules
      await this.loadModule('./server/lib/auth');

      // Reinitialize connections if needed
      await this.reinitializeConnections();
    } catch (error) {
      logger.error('❌ Failed to reload config:', error);
      throw error;
    }
  }

  private async reloadAll(context: ReloadContext) {
    logger.info('🔄 Performing full reload...');
    await this.reloadRoutes(context);
    await this.reloadStorage(context);
    await this.reloadMiddleware(context);
    await this.reloadConfig(context);
  }

  private async restoreState(context: ReloadContext) {
    logger.info('🔄 Restoring state...');

    // Restore preserved connections
    context.preservedState.forEach((value, key) => {
      if (key.startsWith('connection:')) {
        const connectionKey = key.replace('connection:', '');
        this.preservedConnections.set(connectionKey, value);
      }
    });

    // Restore Express app
    if (context.preservedState.has('express:app')) {
      global.app = context.preservedState.get('express:app');
    }

    // Restore storage
    if (context.preservedState.has('storage:instance')) {
      global.storage = context.preservedState.get('storage:instance');
    }

    // Restore WebSocket server
    if (context.preservedState.has('websocket:server')) {
      global.wss = context.preservedState.get('websocket:server');
    }
  }

  private async verifyReload(_context: ReloadContext) {
    logger.info('✅ Verifying reload...');

    // Basic verification checks
    const checks = [
      { name: 'Express app', test: () => !!global.app },
      { name: 'Storage', test: () => !!global.storage },
      { name: 'Database connection', test: () => this.preservedConnections.size > 0 },
    ];

    const failedChecks = checks.filter((check) => !check.test());

    if (failedChecks.length > 0) {
      throw new Error(`Reload verification failed: ${failedChecks.map((c) => c.name).join(', ')}`);
    }

    logger.info('✅ Reload verification passed');
  }

  private async attemptRollback(context: ReloadContext) {
    logger.info('🔄 Attempting rollback...');

    try {
      // Restore previous state
      await this.restoreState(context);
      logger.info('✅ Rollback completed');
    } catch (error) {
      logger.error('❌ Rollback failed:', error);
      // If rollback fails, we might need to restart
      logger.info('⚠️ Rollback failed, manual restart may be required');
    }
  }

  private preserveExpressInstance() {
    if (global.app) {
      logger.info('📦 Preserving Express instance');
    }
  }

  private preserveStorageState() {
    if (global.storage) {
      logger.info('📦 Preserving storage state');
    }
  }

  private async reinitializeConnections() {
    logger.info('🔄 Reinitializing connections...');
    // Reinitialize database connections if needed
  }

  private resolveModulePath(modulePath: string): string | null {
    try {
      return require.resolve(modulePath);
    } catch {
      return null;
    }
  }

  private async loadModule(modulePath: string): Promise<any> {
    try {
      const resolvedPath = this.resolveModulePath(modulePath);
      if (!resolvedPath) {
        throw new Error(`Cannot resolve module: ${modulePath}`);
      }

      // Clear from cache if exists
      if (require.cache[resolvedPath]) {
        delete require.cache[resolvedPath];
      }

      // Load fresh module
      return require(resolvedPath);
    } catch (error) {
      logger.error(`❌ Failed to load module ${modulePath}:`, error);
      throw error;
    }
  }

  private updateReloadStats(success: boolean, duration: number) {
    this.reloadStats.totalReloads++;
    if (success) {
      this.reloadStats.successfulReloads++;
    } else {
      this.reloadStats.failedReloads++;
    }

    this.reloadStats.lastReloadTime = duration;
    this.reloadStats.averageReloadTime =
      (this.reloadStats.averageReloadTime * (this.reloadStats.totalReloads - 1) + duration) /
      this.reloadStats.totalReloads;

    logger.info('📊 Reload stats:', this.reloadStats);
  }

  private handleWatcherError(error: Error) {
    logger.error('❌ Watcher error:', error);
    this.emit('error', error);
  }

  private setupCleanupHandlers() {
    process.on('SIGTERM', () => this.cleanup());
    process.on('SIGINT', () => this.cleanup());
  }

  private cleanup() {
    logger.info('🧹 Cleaning up hot reload system...');

    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }

    this.moduleCache = {};
    this.preservedConnections.clear();
    this.sessionState.clear();
  }

  public getStats() {
    return { ...this.reloadStats };
  }

  public isReady(): boolean {
    return this.watcher !== null && !this.isReloading;
  }

  public destroy() {
    this.cleanup();
    this.removeAllListeners();
  }
}

// Global hot reload instance
export const hotReload = new HotReloadOrchestrator();

// Global state preservation
declare global {
  // eslint-disable-next-line no-var
  var app: any;
  // eslint-disable-next-line no-var
  var storage: any;
  // eslint-disable-next-line no-var
  var wss: any;
}

// Session persistence helper
export class SessionPersistence {
  private static instance: SessionPersistence;
  private sessions = new Map<string, any>();

  static getInstance(): SessionPersistence {
    if (!SessionPersistence.instance) {
      SessionPersistence.instance = new SessionPersistence();
    }
    return SessionPersistence.instance;
  }

  saveSession(sessionId: string, sessionData: any) {
    this.sessions.set(sessionId, {
      data: sessionData,
      timestamp: Date.now(),
    });
  }

  getSession(sessionId: string): any | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    // Check if session is still valid (30 minutes timeout)
    if (Date.now() - session.timestamp > 30 * 60 * 1000) {
      this.sessions.delete(sessionId);
      return null;
    }

    return session.data;
  }

  clearExpiredSessions() {
    const now = Date.now();
    const timeout = 30 * 60 * 1000; // 30 minutes

    Array.from(this.sessions.entries()).forEach(([sessionId, session]) => {
      if (now - session.timestamp > timeout) {
        this.sessions.delete(sessionId);
      }
    });
  }
}

export default hotReload;
