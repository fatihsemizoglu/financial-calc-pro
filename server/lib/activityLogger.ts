import { storage } from '../storage';
import { getRealtimeBroadcaster } from './realtime-broadcaster';
import { logger } from './logger.js';

interface RequestLike {
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface LogActivityParams {
  userId?: string | null;
  username?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  entityName?: string | null;
  details?: Record<string, unknown> | null;
  req?: RequestLike;
}

export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const ipAddress = params.req
      ? (params.req.headers?.['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        params.req.socket?.remoteAddress ||
        null
      : null;

    const userAgent = params.req?.headers?.['user-agent'];
    const userAgentStr = Array.isArray(userAgent) ? userAgent[0] : userAgent || null;

    const activityLog = {
      userId: params.userId || null,
      username: params.username || null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId || null,
      entityName: params.entityName || null,
      details: params.details ? JSON.stringify(params.details) : null,
      ipAddress: ipAddress || null,
      userAgent: userAgentStr,
    };

    const result = await storage.createActivityLog(activityLog);

    // Broadcast the activity to connected admins for real-time dashboard updates
    const broadcaster = getRealtimeBroadcaster();
    if (broadcaster && result) {
      broadcaster.broadcastActivityLog({
        id: result.id || '',
        userId: result.userId || null,
        username: result.username || null,
        action: result.action,
        entityType: result.entityType,
        entityId: result.entityId || null,
        entityName: result.entityName || null,
        details: result.details || null,
        ipAddress: result.ipAddress || null,
        userAgent: result.userAgent || null,
        createdAt: result.createdAt?.toISOString() || new Date().toISOString(),
      });
    }
  } catch (error) {
    logger.error('[ActivityLog] Failed to log activity:', { error });
  }
}
