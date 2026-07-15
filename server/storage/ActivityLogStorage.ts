import crypto from 'crypto';
import { getSupabase } from '../database';
import type { ActivityLog, InsertActivityLog } from '@shared/schema';
import { logger } from '../lib/logger.js';

export interface IActivityLogStorage {
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogs(filters?: {
    userId?: string;
    action?: string;
    entityType?: string;
    entityId?: string;
    limit?: number;
    offset?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ logs: ActivityLog[]; total: number }>;
  getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]>;
  getRecentActivityLogs(limit: number): Promise<ActivityLog[]>;
  getActivityLogStats(): Promise<{
    totalActions: number;
    actionsByType: Record<string, number>;
    actionsByEntity: Record<string, number>;
    recentUsers: string[];
  }>;
  deleteOldActivityLogs(days: number): Promise<number>;
}

export class ActivityLogStorage implements IActivityLogStorage {
  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('activity_logs').insert({
      id,
      user_id: log.userId || null,
      username: log.username || null,
      action: log.action,
      entity_type: log.entityType,
      entity_id: log.entityId || null,
      entity_name: log.entityName || null,
      details: log.details || null,
      ip_address: log.ipAddress || null,
      user_agent: log.userAgent || null,
      created_at: new Date().toISOString(),
    });

    if (error) throw error;
    return this.parseActivityLogRow({ id, ...log, created_at: new Date().toISOString() });
  }

  async getActivityLogs(filters?: {
    userId?: string;
    action?: string;
    entityType?: string;
    entityId?: string;
    limit?: number;
    offset?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ logs: ActivityLog[]; total: number }> {
    const sb = getSupabase();
    const limit = filters?.limit || 50;
    const offset = filters?.offset || 0;

    let query = sb.from('activity_logs').select('*', { count: 'exact' });
    let countQuery = sb.from('activity_logs').select('id', { count: 'exact', head: true });

    if (filters?.userId) {
      query = query.eq('user_id', filters.userId);
      countQuery = countQuery.eq('user_id', filters.userId);
    }
    if (filters?.action) {
      query = query.eq('action', filters.action);
      countQuery = countQuery.eq('action', filters.action);
    }
    if (filters?.entityType) {
      query = query.eq('entity_type', filters.entityType);
      countQuery = countQuery.eq('entity_type', filters.entityType);
    }
    if (filters?.entityId) {
      query = query.eq('entity_id', filters.entityId);
      countQuery = countQuery.eq('entity_id', filters.entityId);
    }
    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
      countQuery = countQuery.gte('created_at', filters.startDate);
    }
    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
      countQuery = countQuery.lte('created_at', filters.endDate);
    }

    const [{ data, error }, { count, error: countError }] = await Promise.all([
      query.order('created_at', { ascending: false }).range(offset, offset + limit - 1),
      countQuery,
    ]);

    if (error) throw error;
    if (countError) {
      logger.error('[ActivityLogStorage] Count error', { error: countError.message });
    }

    const logs = (data || []).map((row: Record<string, unknown>) => this.parseActivityLogRow(row));
    return { logs, total: count || 0 };
  }

  async getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('activity_logs')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((row: Record<string, unknown>) => this.parseActivityLogRow(row));
  }

  async getRecentActivityLogs(limit: number): Promise<ActivityLog[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []).map((row: Record<string, unknown>) => this.parseActivityLogRow(row));
  }

  async getActivityLogStats(): Promise<{
    totalActions: number;
    actionsByType: Record<string, number>;
    actionsByEntity: Record<string, number>;
    recentUsers: string[];
  }> {
    const sb = getSupabase();

    const [totalResult, actionsResult, entitiesResult, usersResult] = await Promise.all([
      sb.from('activity_logs').select('id', { count: 'exact', head: true }),
      sb.from('activity_logs').select('action'),
      sb.from('activity_logs').select('entity_type'),
      sb
        .from('activity_logs')
        .select('username')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    const actionsByType: Record<string, number> = {};
    (actionsResult.data || []).forEach((row: Record<string, unknown>) => {
      const action = row['action'] as string;
      actionsByType[action] = (actionsByType[action] || 0) + 1;
    });

    const actionsByEntity: Record<string, number> = {};
    (entitiesResult.data || []).forEach((row: Record<string, unknown>) => {
      const entityType = row['entity_type'] as string;
      actionsByEntity[entityType] = (actionsByEntity[entityType] || 0) + 1;
    });

    const recentUsers = [
      ...new Set(
        (usersResult.data || [])
          .map((row: Record<string, unknown>) => row['username'] as string)
          .filter(Boolean),
      ),
    ].slice(0, 10);

    return {
      totalActions: totalResult.count || 0,
      actionsByType,
      actionsByEntity,
      recentUsers,
    };
  }

  async deleteOldActivityLogs(days: number): Promise<number> {
    const sb = getSupabase();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const { data, error } = await sb
      .from('activity_logs')
      .delete()
      .lt('created_at', cutoffDate.toISOString())
      .select('id');

    if (error) throw error;
    return (data || []).length;
  }

  private parseActivityLogRow(row: Record<string, unknown>): ActivityLog {
    return {
      id: row['id'] as string,
      userId: (row['user_id'] as string) || null,
      username: (row['username'] as string) || null,
      action: row['action'] as string,
      entityType: row['entity_type'] as string,
      entityId: (row['entity_id'] as string) || null,
      entityName: (row['entity_name'] as string) || null,
      details: (row['details'] as string) || null,
      ipAddress: (row['ip_address'] as string) || null,
      userAgent: (row['user_agent'] as string) || null,
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
    };
  }
}
