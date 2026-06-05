import { db } from '../../../database/drizzle/connection.js';
import { logger } from '../../../shared/utils/logger.js';

export class NewsletterRepository {
  async findByEmail(email: string): Promise<any | null> {
    const { data } = await db
      .from('newsletter_subscriptions')
      .select('*')
      .eq('email', email)
      .single();
    return data || null;
  }

  async findByToken(token: string): Promise<any | null> {
    const { data } = await db
      .from('newsletter_subscriptions')
      .select('*')
      .eq('token', token)
      .single();
    return data || null;
  }

  async create(data: Record<string, any>): Promise<any> {
    const { data: result, error } = await db
      .from('newsletter_subscriptions')
      .insert(data)
      .select('*')
      .single();
    if (error) throw new Error('Failed to create newsletter subscriber');
    return result;
  }

  async update(id: number, data: Record<string, any>): Promise<any | null> {
    await db.from('newsletter_subscriptions').update(data).eq('id', id);
    return this.findById(id);
  }

  async findById(id: number): Promise<any | null> {
    const { data } = await db.from('newsletter_subscriptions').select('*').eq('id', id).single();
    return data || null;
  }

  async findActiveSubscribers(): Promise<any[]> {
    const { data } = await db.from('newsletter_subscriptions').select('*').eq('status', 'active');
    return data || [];
  }

  async countByStatus(status: 'pending' | 'active' | 'unsubscribed'): Promise<number> {
    const { count } = await db
      .from('newsletter_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', status);
    return count || 0;
  }

  async getTotalCount(): Promise<number> {
    const { count } = await db
      .from('newsletter_subscriptions')
      .select('*', { count: 'exact', head: true });
    return count || 0;
  }

  async getRecentSubscribers(days: number = 7): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const { count } = await db
      .from('newsletter_subscriptions')
      .select('*', { count: 'exact', head: true })
      .gte('subscribed_at', cutoffDate.toISOString());
    return count || 0;
  }

  async getStats(): Promise<{
    total: number;
    active: number;
    pending: number;
    unsubscribed: number;
    recent: number;
  }> {
    const [total, active, pending, unsubscribed, recent] = await Promise.all([
      this.getTotalCount(),
      this.countByStatus('active'),
      this.countByStatus('pending'),
      this.countByStatus('unsubscribed'),
      this.getRecentSubscribers(7),
    ]);

    return { total, active, pending, unsubscribed, recent };
  }
}

export const newsletterRepository = new NewsletterRepository();
