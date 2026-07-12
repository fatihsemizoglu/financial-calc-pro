import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
// @ts-expect-error - cookie module lacks bundled types
import cookie from 'cookie';
import { verifyAccessToken } from './auth.js';
import { nanoid } from 'nanoid';

// Types for WebSocket connections
export interface WebSocketConnection {
  id: string;
  ws: WebSocket;
  userId?: string;
  username?: string;
  role?: string;
  isAlive: boolean;
  connectedAt: number;
  lastActivity: number;
  subscriptions: Set<string>;
  ipAddress?: string;
  userAgent?: string;
}

export interface RealtimeMessage {
  type: string;
  payload: any;
  timestamp: number;
  messageId?: string;
  userId?: string;
  targetUsers?: string[];
  targetRoles?: string[];
  broadcast?: boolean;
}

// WebSocket message types
export enum MessageType {
  // Connection management
  CONNECTION_ACK = 'connection_ack',
  HEARTBEAT = 'heartbeat',
  HEARTBEAT_ACK = 'heartbeat_ack',
  ERROR = 'error',

  // System notifications
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  MAINTENANCE_MODE = 'maintenance_mode',
  HOT_RELOAD_START = 'hot_reload_start',
  HOT_RELOAD_END = 'hot_reload_end',

  // Content updates
  CACHE_PURGED = 'cache_purged',
  NEW_CONTENT = 'new_content',
  UPDATED_CONTENT = 'updated_content',
  DELETED_CONTENT = 'deleted_content',

  // Admin notifications
  ADMIN_NOTIFICATION = 'admin_notification',
  USER_ACTIVITY = 'user_activity',

  // Feedback and interactions
  NEW_FEEDBACK = 'new_feedback',
  COMMENT_APPROVED = 'comment_approved',
  USER_REGISTRATION = 'user_registration',

  // Analytics
  METRICS_UPDATE = 'metrics_update',
  TRAFFIC_SPIKE = 'traffic_spike',

  // Real-time collaboration
  LIVE_EDITING = 'live_editing',
  ADMIN_SESSION = 'admin_session',
}

export class WebSocketServerManager {
  private wss: WebSocketServer | null = null;
  private connections = new Map<string, WebSocketConnection>();
  private connectionStats = {
    totalConnections: 0,
    activeConnections: 0,
    totalMessages: 0,
    failedMessages: 0,
    averageResponseTime: 0,
  };
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private metricsInterval: NodeJS.Timeout | null = null;
  private isShuttingDown = false;

  constructor(server: Server) {
    console.log('⏸️ WebSocket server is disabled');
    void server;

    // WebSocket server disabled - using HTTP polling instead
    // To re-enable, uncomment the code below:
    /*
    console.log('🚀 Initializing enhanced WebSocket server...');
    
    // Initialize WebSocket server with enhanced security
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws',
      perMessageDeflate: {
        // Enable compression with security settings
        threshold: 1024,
        concurrencyLimit: 50,
        zlibDeflateOptions: {
          windowBits: 14,
          memLevel: 8
        }
      },
      maxPayload: 1024 * 1024, // 1MB max payload
      clientTracking: true,
      verifyClient: (info: { origin: string; req: any; secure: boolean }) => {
        // Basic origin verification
        const origin = info.origin;
        if (process.env.NODE_ENV === 'production') {
          const allowedOrigins = [
            process.env.FRONTEND_URL,
            'https://financialcalcpro.vercel.app'
          ].filter(Boolean);
          
          return !origin || allowedOrigins.includes(origin);
        }
        return true; // Allow all in development
      }
    });

    this.setupWebSocketServer();
    this.setupHeartbeat();
    this.setupMetricsBroadcasting();
    
    console.log('✅ Enhanced WebSocket server initialized');
    */
  }

  private setupWebSocketServer() {
    if (!this.wss) return;

    this.wss.on('connection', (ws: WebSocket, request) => {
      this.handleConnection(ws, request);
    });

    this.wss.on('error', (error) => {
      console.error('❌ WebSocket server error:', error);
      this.connectionStats.failedMessages++;
    });

    this.wss.on('close', () => {
      console.log('🔌 WebSocket server closed');
      this.cleanup();
    });
  }

  private async handleConnection(ws: WebSocket, request: any) {
    const connectionId = nanoid();

    try {
      // Parse cookies for authentication
      let userInfo: { userId: string; role: string } | null = null;
      const ipAddress =
        request.socket?.remoteAddress || request.headers['x-forwarded-for'] || 'unknown';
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
              // Additional user info can be fetched here if needed
            };
          }
        }
      } catch (cookieError) {
        console.warn('⚠️ Cookie parsing error:', cookieError);
      }

      // Create connection object
      const connection: WebSocketConnection = {
        id: connectionId,
        ws,
        userId: userInfo?.userId,
        role: userInfo?.role,
        isAlive: true,
        connectedAt: Date.now(),
        lastActivity: Date.now(),
        subscriptions: new Set(['system', 'general']),
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
      };

      // Set up WebSocket event handlers
      ws.on('message', (data: Buffer) => {
        this.handleMessage(connection, data);
      });

      ws.on('pong', () => {
        connection.isAlive = true;
        connection.lastActivity = Date.now();
      });

      ws.on('close', () => {
        this.handleDisconnection(connectionId);
      });

      ws.on('error', (error) => {
        console.error(`❌ WebSocket error for connection ${connectionId}:`, error);
        this.handleDisconnection(connectionId);
      });

      // Store connection
      this.connections.set(connectionId, connection);
      this.connectionStats.totalConnections++;
      this.connectionStats.activeConnections++;

      // Send welcome message
      const welcomeMessage: RealtimeMessage = {
        type: MessageType.CONNECTION_ACK,
        payload: {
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
        timestamp: Date.now(),
        messageId: nanoid(),
      };

      this.sendMessage(connectionId, welcomeMessage);

      // Log connection
      console.log(`🔌 WebSocket connection established: ${connectionId}`, {
        userId: userInfo?.userId || 'anonymous',
        role: userInfo?.role || 'guest',
        ipAddress: connection.ipAddress,
      });

      // Notify admins of new connection (optional)
      if (userInfo?.role === 'admin') {
        this.broadcastToAdmins({
          type: MessageType.USER_ACTIVITY,
          payload: {
            action: 'admin_connected',
            userId: userInfo.userId,
            timestamp: Date.now(),
          },
          timestamp: Date.now(),
          messageId: nanoid(),
        });
      }
    } catch (error) {
      console.error('❌ Error handling WebSocket connection:', error);
      ws.close(1011, 'Internal server error');
    }
  }

  private handleMessage(connection: WebSocketConnection, data: Buffer) {
    try {
      const message: RealtimeMessage = JSON.parse(data.toString());
      connection.lastActivity = Date.now();
      this.connectionStats.totalMessages++;

      // Handle different message types
      switch (message.type) {
        case MessageType.HEARTBEAT:
          this.sendMessage(connection.id, {
            type: MessageType.HEARTBEAT_ACK,
            payload: { serverTime: Date.now() },
            timestamp: Date.now(),
            messageId: nanoid(),
          });
          break;

        case 'subscribe':
          if (message.payload?.channel) {
            connection.subscriptions.add(message.payload.channel);
            this.sendMessage(connection.id, {
              type: 'subscription_ack',
              payload: { channel: message.payload.channel },
              timestamp: Date.now(),
              messageId: nanoid(),
            });
          }
          break;

        case 'unsubscribe':
          if (message.payload?.channel) {
            connection.subscriptions.delete(message.payload.channel);
            this.sendMessage(connection.id, {
              type: 'unsubscription_ack',
              payload: { channel: message.payload.channel },
              timestamp: Date.now(),
              messageId: nanoid(),
            });
          }
          break;

        case 'ping':
          this.sendMessage(connection.id, {
            type: 'pong',
            payload: { serverTime: Date.now() },
            timestamp: Date.now(),
            messageId: nanoid(),
          });
          break;

        default:
          console.log(`📨 Received message type: ${message.type} from ${connection.id}`);
      }
    } catch (error) {
      console.error('❌ Error parsing WebSocket message:', error);
      this.sendError(connection.id, 'Invalid message format');
    }
  }

  private handleDisconnection(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (connection) {
      // Notify admins of disconnection
      if (connection.role === 'admin' && connection.userId) {
        this.broadcastToAdmins({
          type: MessageType.USER_ACTIVITY,
          payload: {
            action: 'admin_disconnected',
            userId: connection.userId,
            timestamp: Date.now(),
          },
          timestamp: Date.now(),
          messageId: nanoid(),
        });
      }

      // Clean up connection
      this.connections.delete(connectionId);
      this.connectionStats.activeConnections--;

      console.log(`🔌 WebSocket connection closed: ${connectionId}`, {
        userId: connection.userId || 'anonymous',
        duration: Date.now() - connection.connectedAt,
      });
    }
  }

  private setupHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isShuttingDown || !this.wss) return;

      this.wss.clients.forEach((ws: WebSocket) => {
        const connection = Array.from(this.connections.values()).find((conn) => conn.ws === ws);
        if (!connection) return;

        if (!connection.isAlive) {
          console.log(`💔 Terminating inactive connection: ${connection.id}`);
          ws.terminate();
          this.handleDisconnection(connection.id);
          return;
        }

        connection.isAlive = false;
        ws.ping();
      });
    }, 30000); // 30 seconds
  }

  private setupMetricsBroadcasting() {
    this.metricsInterval = setInterval(async () => {
      if (this.isShuttingDown) return;

      try {
        // Get current metrics
        const metrics = await this.getMetrics();

        // Broadcast to admin subscribers
        this.broadcastToSubscribers('metrics', {
          type: MessageType.METRICS_UPDATE,
          payload: metrics,
          timestamp: Date.now(),
          messageId: nanoid(),
        });
      } catch (error) {
        console.error('❌ Error broadcasting metrics:', error);
      }
    }, 10000); // Every 10 seconds
  }

  private async getMetrics() {
    return {
      connections: {
        total: this.connectionStats.totalConnections,
        active: this.connectionStats.activeConnections,
        byRole: this.getConnectionStatsByRole(),
      },
      messages: {
        total: this.connectionStats.totalMessages,
        failed: this.connectionStats.failedMessages,
        averageResponseTime: this.connectionStats.averageResponseTime,
      },
      server: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: Date.now(),
      },
    };
  }

  private getConnectionStatsByRole() {
    const stats = { admin: 0, user: 0, anonymous: 0 };
    this.connections.forEach((conn) => {
      if (conn.role === 'admin') stats.admin++;
      else if (conn.userId) stats.user++;
      else stats.anonymous++;
    });
    return stats;
  }

  // Public methods for broadcasting messages
  public sendMessage(connectionId: string, message: RealtimeMessage): boolean {
    const connection = this.connections.get(connectionId);
    if (!connection || connection.ws.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      connection.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error(`❌ Failed to send message to ${connectionId}:`, error);
      return false;
    }
  }

  public broadcast(message: RealtimeMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToRole(role: string, message: RealtimeMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.role === role && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToAdmins(message: RealtimeMessage): number {
    return this.broadcastToRole('admin', message);
  }

  public broadcastToUser(userId: string, message: RealtimeMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.userId === userId && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public broadcastToSubscribers(channel: string, message: RealtimeMessage): number {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.subscriptions.has(channel) && this.sendMessage(connection.id, message)) {
        sentCount++;
      }
    });
    return sentCount;
  }

  public sendError(connectionId: string, error: string) {
    const message: RealtimeMessage = {
      type: MessageType.ERROR,
      payload: { error, timestamp: Date.now() },
      timestamp: Date.now(),
      messageId: nanoid(),
    };
    this.sendMessage(connectionId, message);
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

    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }

    // Close all connections
    this.connections.forEach((connection) => {
      try {
        connection.ws.close(1001, 'Server shutting down');
      } catch (error) {
        // Ignore close errors
      }
    });

    this.connections.clear();
  }

  public destroy() {
    console.log('🧹 Destroying WebSocket server...');
    this.cleanup();
    if (this.wss) {
      this.wss.close();
    }
  }
}

// Export singleton instance
let wsServerManager: WebSocketServerManager | null = null;

export function initializeWebSocketServer(server: Server): WebSocketServerManager {
  if (wsServerManager) {
    console.log('⚠️ WebSocket server already initialized');
    return wsServerManager;
  }

  wsServerManager = new WebSocketServerManager(server);

  // Make it available globally for broadcasting
  global.wss = wsServerManager;

  return wsServerManager;
}

export function getWebSocketServer(): WebSocketServerManager | null {
  return wsServerManager;
}

export default wsServerManager;
