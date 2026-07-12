import { Request, Response } from 'express';
import { nanoid } from 'nanoid';
// @ts-expect-error - cookie module lacks bundled types
import cookie from 'cookie';
import { verifyAccessToken } from './auth.js';

// Whitelist of allowed origins for CORS
const ALLOWED_ORIGINS = ['https://financialcalcpro.vercel.app'];

// Helper function to validate origin against whitelist
function getAllowedOrigin(origin: string | undefined): string {
  if (!origin) return ALLOWED_ORIGINS[0] || '*';

  // Check if origin is in whitelist
  if (ALLOWED_ORIGINS.includes(origin)) {
    return origin;
  }

  // Reject unknown origins - return first allowed origin instead of wildcard
  console.warn(`⚠️ Rejected unknown CORS origin: ${origin}`);
  return ALLOWED_ORIGINS[0] || '';
}

// Types for SSE connections
export interface SSEConnection {
  id: string;
  response: Response;
  userId?: string;
  username?: string;
  role?: string;
  connectedAt: number;
  lastActivity: number;
  subscriptions: Set<string>;
  ipAddress?: string;
  userAgent?: string;
}

export interface SSEMessage {
  type: string;
  data: any;
  id?: string;
  event?: string;
  retry?: number;
}

export class SSEHandler {
  private connections = new Map<string, SSEConnection>();
  private connectionStats = {
    totalConnections: 0,
    activeConnections: 0,
    totalMessages: 0,
    failedMessages: 0,
  };
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private isShuttingDown = false;

  constructor() {
    console.log('📡 Initializing SSE handler...');
    this.setupHeartbeat();
    console.log('✅ SSE handler initialized');
  }

  private setupHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isShuttingDown) return;

      const now = Date.now();
      const timeout = 5 * 60 * 1000; // 5 minutes timeout

      // Check for stale connections
      Array.from(this.connections.entries()).forEach(([id, connection]) => {
        if (now - connection.lastActivity > timeout) {
          console.log(`🕐 Closing stale SSE connection: ${id}`);
          this.closeConnection(id);
        }
      });
    }, 60000); // Check every minute
  }

  public handleConnection(request: Request, response: Response) {
    const connectionId = nanoid();

    try {
      // Parse cookies for authentication
      let userInfo: { userId: string; role: string } | null = null;
      const ipAddress = request.ip || request.connection.remoteAddress || 'unknown';
      const userAgent = request.headers['user-agent'] || 'unknown';

      try {
        const cookies = cookie.parse(request.headers.cookie || '');
        const accessToken = cookies['accessToken'];

        if (accessToken) {
          const decoded = verifyAccessToken(accessToken);
          if (decoded) {
            userInfo = {
              userId: decoded.userId,
              role: decoded.role,
            };
          }
        }
      } catch (cookieError) {
        console.warn('⚠️ Cookie parsing error for SSE:', cookieError);
      }

      // Set SSE headers with secure CORS
      const allowedOrigin = getAllowedOrigin(request.headers.origin as string | undefined);
      response.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Headers': 'Cache-Control',
      });

      // Create connection object
      const connection: SSEConnection = {
        id: connectionId,
        response,
        userId: userInfo?.userId,
        role: userInfo?.role,
        connectedAt: Date.now(),
        lastActivity: Date.now(),
        subscriptions: new Set(['system', 'general']),
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
      };

      // Store connection
      this.connections.set(connectionId, connection);
      this.connectionStats.totalConnections++;
      this.connectionStats.activeConnections++;

      // Send initial connection message
      this.sendMessage(connectionId, {
        type: 'connection_ack',
        data: {
          connectionId,
          userInfo: userInfo
            ? {
                userId: userInfo.userId,
                role: userInfo.role,
              }
            : null,
          serverTime: Date.now(),
          features: ['heartbeat', 'targeted_messaging', 'subscriptions'],
        },
        event: 'connection',
        id: nanoid(),
      });

      // Handle client disconnect
      request.on('close', () => {
        this.handleDisconnection(connectionId);
      });

      request.on('error', () => {
        this.handleDisconnection(connectionId);
      });

      // Log connection
      console.log(`📡 SSE connection established: ${connectionId}`, {
        userId: userInfo?.userId || 'anonymous',
        role: userInfo?.role || 'guest',
        ipAddress: connection.ipAddress,
      });

      // Send periodic heartbeats to keep connection alive
      this.sendHeartbeat(connectionId);
    } catch (error) {
      console.error('❌ Error handling SSE connection:', error);
      response.writeHead(500, { 'Content-Type': 'text/plain' });
      response.end('Internal server error');
    }
  }

  private handleDisconnection(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (connection) {
      this.connections.delete(connectionId);
      this.connectionStats.activeConnections--;

      console.log(`📡 SSE connection closed: ${connectionId}`, {
        userId: connection.userId || 'anonymous',
        duration: Date.now() - connection.connectedAt,
      });
    }
  }

  private closeConnection(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (connection) {
      try {
        connection.response.end();
      } catch (error) {
        // Ignore end errors
      }
      this.handleDisconnection(connectionId);
    }
  }

  private sendMessage(connectionId: string, message: SSEMessage): boolean {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      return false;
    }

    try {
      const data = typeof message.data === 'string' ? message.data : JSON.stringify(message.data);

      let sseMessage = '';

      if (message.id) {
        sseMessage += `id: ${message.id}\n`;
      }

      if (message.event) {
        sseMessage += `event: ${message.event}\n`;
      }

      if (message.retry) {
        sseMessage += `retry: ${message.retry}\n`;
      }

      sseMessage += `data: ${data}\n\n`;

      connection.response.write(sseMessage);
      connection.lastActivity = Date.now();
      this.connectionStats.totalMessages++;

      return true;
    } catch (error) {
      console.error(`❌ Failed to send SSE message to ${connectionId}:`, error);
      this.connectionStats.failedMessages++;
      this.closeConnection(connectionId);
      return false;
    }
  }

  private sendHeartbeat(connectionId: string) {
    this.sendMessage(connectionId, {
      type: 'heartbeat',
      data: { serverTime: Date.now() },
      event: 'heartbeat',
      id: nanoid(),
    });
  }

  // Public methods for broadcasting messages
  public broadcast(message: SSEMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToRole(role: string, message: SSEMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.role === role && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToAdmins(message: SSEMessage): number {
    return this.broadcastToRole('admin', message);
  }

  public broadcastToUser(userId: string, message: SSEMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.userId === userId && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToSubscribers(channel: string, message: SSEMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.subscriptions.has(channel) && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public sendError(connectionId: string, error: string) {
    this.sendMessage(connectionId, {
      type: 'error',
      data: { error, timestamp: Date.now() },
      event: 'error',
      id: nanoid(),
    });
  }

  // Utility methods
  public getConnectionStats() {
    return {
      ...this.connectionStats,
      connections: Array.from(this.connections.values()).map((conn) => ({
        id: conn.id,
        userId: conn.userId,
        role: conn.role,
        connectedAt: conn.connectedAt,
        lastActivity: conn.lastActivity,
        subscriptions: Array.from(conn.subscriptions),
      })),
    };
  }

  public getActiveConnections() {
    return this.connections.size;
  }

  private cleanup() {
    this.isShuttingDown = true;

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // Close all connections
    Array.from(this.connections.keys()).forEach((connectionId) => {
      this.closeConnection(connectionId);
    });
  }

  public destroy() {
    console.log('🧹 Destroying SSE handler...');
    this.cleanup();
  }
}

// Export singleton instance
let sseHandler: SSEHandler | null = null;

export function initializeSSEHandler(): SSEHandler {
  if (sseHandler) {
    console.log('⚠️ SSE handler already initialized');
    return sseHandler;
  }

  sseHandler = new SSEHandler();
  return sseHandler;
}

export function getSSEHandler(): SSEHandler | null {
  return sseHandler;
}

export default sseHandler;
