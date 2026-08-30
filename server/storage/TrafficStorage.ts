import crypto from 'crypto';
import { getSupabase, runRpcWithFallback } from '../database';
import { logger } from '../lib/logger.js';
import type {
  Comment,
  InsertComment,
  Feedback,
  InsertFeedback,
  Media,
  InsertMedia,
  TrafficStats,
} from '@shared/schema';
import type { ICommentStorage, IFeedbackStorage, IMediaStorage, ITrafficStorage } from './types';

export class CommentStorage implements ICommentStorage {
  async getAllComments(): Promise<Comment[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseCommentRow(row)) as Comment[];
  }

  async getCommentsByBlogPost(blogPostId: string): Promise<Comment[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('comments')
      .select('*')
      .eq('blog_post_id', blogPostId)
      .eq('approved', true)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseCommentRow(row)) as Comment[];
  }

  async getCommentsByCalculation(calculationId: string): Promise<Comment[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('comments')
      .select('*')
      .eq('calculation_id', calculationId)
      .eq('approved', true)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseCommentRow(row)) as Comment[];
  }

  /** Hesaplamanın onaylı yorumlarının ortalama puanı ve yorum sayısı. */
  async getCalculationRatingSummary(
    calculationId: string,
  ): Promise<{ average: number | null; count: number }> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('comments')
      .select('rating')
      .eq('calculation_id', calculationId)
      .eq('approved', true);
    if (error || !data) return { average: null, count: 0 };
    const ratings = data
      .map((r: Record<string, unknown>) => r['rating'] as number | null)
      .filter((r): r is number => typeof r === 'number' && r >= 1 && r <= 5);
    if (ratings.length === 0) return { average: null, count: 0 };
    const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    return { average: Math.round(average * 10) / 10, count: ratings.length };
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('comments').insert({
      id,
      blog_post_id: comment.blogPostId || null,
      calculation_id: comment.calculationId || null,
      rating: comment.rating ?? null,
      author_name: comment.authorName,
      author_email: comment.authorEmail,
      content: comment.content,
      approved: false,
      created_at: new Date().toISOString(),
    });
    if (error) throw error;
    return { id, ...comment, approved: false, createdAt: new Date() } as Comment;
  }

  async approveComment(id: string): Promise<Comment | undefined> {
    const sb = getSupabase();
    await sb.from('comments').update({ approved: true }).eq('id', id);
    const { data } = await sb.from('comments').select('*').eq('id', id).single();
    if (!data) return undefined;
    return this.parseCommentRow(data) as Comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb.from('comments').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  private parseCommentRow(row: Record<string, unknown>): Partial<Comment> {
    return {
      id: row['id'] as string,
      blogPostId: (row['blog_post_id'] as string) || null,
      calculationId: (row['calculation_id'] as string) || null,
      rating: (row['rating'] as number) || null,
      authorName: row['author_name'] as string,
      authorEmail: row['author_email'] as string,
      content: row['content'] as string,
      approved: !!row['approved'],
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
    };
  }
}

export class FeedbackStorage implements IFeedbackStorage {
  async getAllFeedback(): Promise<Feedback[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseFeedbackRow(row)) as Feedback[];
  }

  async createFeedback(feedback: InsertFeedback): Promise<Feedback> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const categoryValue = feedback.category || 'genel';
    const sourceValue = feedback.source || 'iletisim';

    const { error } = await sb.from('feedback').insert({
      id,
      name: feedback.name,
      phone: feedback.phone ?? null,
      email: feedback.email || '',
      subject: feedback.subject,
      message: feedback.message,
      category: categoryValue,
      source: sourceValue,
      full_name: feedback.name,
      is_read: false,
      created_at: new Date().toISOString(),
    });
    if (error) {
      logger.error('[FeedbackStorage] Supabase insert error:', {
        error: error.message,
        code: error.code,
      });
      throw error;
    }

    return {
      id,
      name: feedback.name,
      phone: feedback.phone ?? null,
      email: feedback.email || '',
      subject: feedback.subject,
      message: feedback.message,
      category: categoryValue,
      source: sourceValue,
      isRead: false,
      createdAt: new Date(),
    } as Feedback;
  }

  async markFeedbackAsRead(id: string): Promise<Feedback | undefined> {
    const sb = getSupabase();
    await sb.from('feedback').update({ is_read: true }).eq('id', id);
    const { data } = await sb.from('feedback').select('*').eq('id', id).single();
    if (!data) return undefined;
    return this.parseFeedbackRow(data) as Feedback;
  }

  async deleteFeedback(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb.from('feedback').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  private parseFeedbackRow(row: Record<string, unknown>): Partial<Feedback> {
    return {
      id: row['id'] as string,
      name: row['name'] as string,
      phone: (row['phone'] as string | null) ?? null,
      email: (row['email'] as string | null) ?? '',
      subject: row['subject'] as string,
      message: row['message'] as string,
      category: row['category'] as string | null,
      source: row['source'] as string | null,
      isRead: !!row['is_read'],
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
    };
  }
}

export class MediaStorage implements IMediaStorage {
  async getAllMedia(): Promise<Media[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseMediaRow(row)) as Media[];
  }

  async createMedia(media: InsertMedia): Promise<Media> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('media').insert({
      id,
      filename: media.filename,
      path: media.path,
      url: media.url,
      size: media.size,
      mimetype: media.mimetype,
      created_at: new Date().toISOString(),
    });
    if (error) throw error;
    return { ...media, id, createdAt: new Date() } as Media;
  }

  async deleteMedia(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb.from('media').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  private parseMediaRow(row: Record<string, unknown>): Partial<Media> {
    return {
      id: row['id'] as string,
      filename: row['filename'] as string,
      path: row['path'] as string,
      url: row['url'] as string,
      size: row['size'] as number,
      mimetype: row['mimetype'] as string,
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
    };
  }
}

export class TrafficStorage implements ITrafficStorage {
  async getTrafficStats(days: number = 30): Promise<TrafficStats[]> {
    try {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('traffic_stats')
        .select('*')
        .order('date', { ascending: false })
        .limit(days);

      if (error || !data) return [];
      return data.map((row: Record<string, unknown>) =>
        this.parseTrafficStatsRow(row),
      ) as TrafficStats[];
    } catch {
      return [];
    }
  }

  async incrementTrafficStats(pagePath: string, isUnique: boolean): Promise<void> {
    const today = new Date().toISOString().split('T')[0];

    await runRpcWithFallback<void>(
      'increment_traffic_stats',
      { stat_date: today, is_uniq: isUnique },
      async () => {
        const sb = getSupabase();
        const { data: existing } = await sb
          .from('traffic_stats')
          .select('page_views, unique_visitors')
          .eq('date', today)
          .single();

        if (!existing) {
          await sb.from('traffic_stats').upsert(
            {
              date: today,
              page_views: 1,
              unique_visitors: isUnique ? 1 : 0,
            },
            { onConflict: 'date' },
          );
        } else {
          await sb
            .from('traffic_stats')
            .update({
              page_views: (existing.page_views || 0) + 1,
              unique_visitors: (existing.unique_visitors || 0) + (isUnique ? 1 : 0),
            })
            .eq('date', today);
        }
      },
      'TrafficStorage',
      2,
    );
  }

  private parseTrafficStatsRow(row: Record<string, unknown>): Partial<TrafficStats> {
    return {
      id: row['id'] as string,
      date: row['date'] as string,
      pageViews: row['page_views'] as number,
      uniqueVisitors: row['unique_visitors'] as number,
    };
  }
}
