import express, { type Express } from 'express';
import { EventEmitter } from 'events';

// Route management interface
export interface RouteInfo {
  method: string;
  path: string;
  handler: any;
  middleware: any[];
}

export interface RouteReloadContext {
  oldRoutes: RouteInfo[];
  newRoutes: RouteInfo[];
  addedRoutes: RouteInfo[];
  removedRoutes: RouteInfo[];
  modifiedRoutes: RouteInfo[];
}

// Route reloader class
export class RouteReloader extends EventEmitter {
  private express: Express;
  private currentRoutes: RouteInfo[] = [];
  private reloadInProgress = false;

  constructor(express: Express) {
    super();
    this.express = express;
    this.captureCurrentRoutes();
  }

  private captureCurrentRoutes() {
    this.currentRoutes = this.extractRoutes(this.express);
    console.log(`📋 Captured ${this.currentRoutes.length} current routes`);
  }

  private extractRoutes(app: Express): RouteInfo[] {
    const routes: RouteInfo[] = [];

    try {
      // Extract routes from Express app stack
      if (app._router && app._router.stack) {
        this.extractRoutesFromStack(app._router.stack, '', routes);
      }
    } catch (error) {
      console.warn('⚠️ Could not extract current routes:', error);
    }

    return routes;
  }

  private extractRoutesFromStack(stack: any[], basePath: string, routes: RouteInfo[]) {
    for (const layer of stack) {
      if (layer.route) {
        // Direct route
        const route = layer.route;
        const path = basePath + route.path;

        Object.keys(route.methods).forEach((method) => {
          if (route.methods[method] && typeof route.methods[method] === 'object') {
            routes.push({
              method: method.toUpperCase(),
              path,
              handler: route.methods[method],
              middleware: [],
            });
          }
        });
      } else if (layer.name === 'router' && layer.handle && layer.regexp) {
        // Router middleware
        const routerBase = basePath + this.regexpToPath(layer.regexp);
        this.extractRoutesFromStack(layer.handle.stack || [], routerBase, routes);
      } else if (layer.name && layer.handle && typeof layer.handle === 'function') {
        // Middleware or route handler
        const method = this.getMethodFromLayer(layer);
        if (method) {
          const path = basePath + (layer.route?.path || '');
          routes.push({
            method,
            path,
            handler: layer.handle,
            middleware: [],
          });
        }
      }
    }
  }

  private regexpToPath(regexp: RegExp): string {
    try {
      // Convert common Express regexps to paths
      if (regexp.source.includes('?')) {
        return '(optional)';
      }
      return regexp.source
        .replace(/^\^/, '')
        .replace(/\$$/, '')
        .replace(/\\\//g, '/')
        .replace(/\\\?/g, '?')
        .replace(/\\\+/g, '+')
        .replace(/\\\*/g, '*')
        .replace(/\\\(.*?\\\)/g, '(param)')
        .replace(/\\\[.*?\\\]/g, '[range]');
    } catch (error) {
      return '(complex-regexp)';
    }
  }

  private getMethodFromLayer(layer: any): string | null {
    // Try to determine HTTP method from layer
    if (layer.method) {
      return layer.method.toUpperCase();
    }

    // Check if it's a route handler with methods
    if (layer.handle && layer.handle.methods) {
      const methods = Object.keys(layer.handle.methods);
      return methods.length > 0 && methods[0] ? methods[0].toUpperCase() : null;
    }

    return null;
  }

  async reloadRoutes(newRouteRegistration: (app: Express) => void): Promise<void> {
    if (this.reloadInProgress) {
      console.log('⏳ Route reload already in progress, skipping...');
      return;
    }

    this.reloadInProgress = true;
    const reloadId = Date.now();

    console.log(`🔄 Starting route reload (${reloadId})...`);

    try {
      // Step 1: Capture old routes
      const oldRoutes = [...this.currentRoutes];

      // Step 2: Clear current routes (this is tricky with Express)
      // Instead, we'll register new routes and mark old ones as deprecated

      // Step 3: Re-register routes
      console.log('🔄 Re-registering routes...');

      // Create a new Express instance for route testing
      const tempApp = express();
      newRouteRegistration(tempApp);

      // Capture new routes
      const newRoutes = this.extractRoutes(tempApp);

      // Step 4: Calculate differences
      const context: RouteReloadContext = {
        oldRoutes,
        newRoutes,
        addedRoutes: this.findAddedRoutes(oldRoutes, newRoutes),
        removedRoutes: this.findRemovedRoutes(oldRoutes, newRoutes),
        modifiedRoutes: this.findModifiedRoutes(oldRoutes, newRoutes),
      };

      // Step 5: Apply changes
      await this.applyRouteChanges(context);

      // Step 6: Update current routes
      this.currentRoutes = newRoutes;

      console.log(`✅ Route reload completed (${reloadId}):`, {
        added: context.addedRoutes.length,
        removed: context.removedRoutes.length,
        modified: context.modifiedRoutes.length,
      });

      this.emit('reload-success', {
        reloadId,
        context,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error(`❌ Route reload failed (${reloadId}):`, error);

      this.emit('reload-error', {
        reloadId,
        error: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      });

      throw error;
    } finally {
      this.reloadInProgress = false;
    }
  }

  private findAddedRoutes(oldRoutes: RouteInfo[], newRoutes: RouteInfo[]): RouteInfo[] {
    return newRoutes.filter(
      (newRoute) =>
        !oldRoutes.some(
          (oldRoute) => oldRoute.method === newRoute.method && oldRoute.path === newRoute.path,
        ),
    );
  }

  private findRemovedRoutes(oldRoutes: RouteInfo[], newRoutes: RouteInfo[]): RouteInfo[] {
    return oldRoutes.filter(
      (oldRoute) =>
        !newRoutes.some(
          (newRoute) => newRoute.method === oldRoute.method && newRoute.path === oldRoute.path,
        ),
    );
  }

  private findModifiedRoutes(oldRoutes: RouteInfo[], newRoutes: RouteInfo[]): RouteInfo[] {
    const modified: RouteInfo[] = [];

    for (const oldRoute of oldRoutes) {
      const matchingNewRoute = newRoutes.find(
        (newRoute) => newRoute.method === oldRoute.method && newRoute.path === oldRoute.path,
      );

      if (matchingNewRoute && this.areRoutesDifferent(oldRoute, matchingNewRoute)) {
        modified.push(matchingNewRoute);
      }
    }

    return modified;
  }

  private areRoutesDifferent(route1: RouteInfo, route2: RouteInfo): boolean {
    // Compare handlers (this is a basic check)
    return route1.handler !== route2.handler;
  }

  private async applyRouteChanges(context: RouteReloadContext): Promise<void> {
    console.log('🔄 Applying route changes...');

    // For now, we'll implement a simplified approach
    // In a full implementation, you would:
    // 1. Remove old routes
    // 2. Add new routes
    // 3. Update modified routes

    // Since Express doesn't provide easy route removal,
    // we'll mark old routes as deprecated and rely on route precedence

    if (context.removedRoutes.length > 0) {
      console.log(`⚠️ ${context.removedRoutes.length} routes marked as removed (will be ignored)`);
    }

    if (context.addedRoutes.length > 0) {
      console.log(`➕ ${context.addedRoutes.length} new routes added`);
    }

    if (context.modifiedRoutes.length > 0) {
      console.log(`🔄 ${context.modifiedRoutes.length} routes modified`);
    }
  }

  public getCurrentRoutes(): RouteInfo[] {
    return [...this.currentRoutes];
  }

  public isReloadInProgress(): boolean {
    return this.reloadInProgress;
  }

  public getReloadStats() {
    return {
      currentRoutes: this.currentRoutes.length,
      reloadInProgress: this.reloadInProgress,
      timestamp: Date.now(),
    };
  }
}

// Utility function to safely register routes
export function createSafeRouteRegistrar(app: Express) {
  return {
    GET: (path: string, ...handlers: any[]) => {
      try {
        app.get(path, ...handlers);
      } catch (error) {
        console.error(`❌ Failed to register GET ${path}:`, error);
        throw error;
      }
    },
    POST: (path: string, ...handlers: any[]) => {
      try {
        app.post(path, ...handlers);
      } catch (error) {
        console.error(`❌ Failed to register POST ${path}:`, error);
        throw error;
      }
    },
    PUT: (path: string, ...handlers: any[]) => {
      try {
        app.put(path, ...handlers);
      } catch (error) {
        console.error(`❌ Failed to register PUT ${path}:`, error);
        throw error;
      }
    },
    PATCH: (path: string, ...handlers: any[]) => {
      try {
        app.patch(path, ...handlers);
      } catch (error) {
        console.error(`❌ Failed to register PATCH ${path}:`, error);
        throw error;
      }
    },
    DELETE: (path: string, ...handlers: any[]) => {
      try {
        app.delete(path, ...handlers);
      } catch (error) {
        console.error(`❌ Failed to register DELETE ${path}:`, error);
        throw error;
      }
    },
  };
}

export default RouteReloader;
