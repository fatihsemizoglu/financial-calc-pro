// ============================================================================
// Notification Service
// Admin notifications for system events
// ============================================================================

import { mailService } from '../../infrastructure/mail/mail.service.js';
import { logger } from '../../shared/logger.js';
import { getPool } from '../../infrastructure/database/connection.js';
import crypto from 'crypto';

function generateUUID(): string {
  return crypto.randomUUID();
}

// Notification types
export enum NotificationType {
  COMMENT_ADDED = 'comment_added',
  MESSAGE_RECEIVED = 'message_received',
  CALCULATION_CREATED = 'calculation_created',
  BLOG_POST_CREATED = 'blog_post_created',
  CATEGORY_CREATED = 'category_created',
  CATEGORY_DELETED = 'category_deleted',
  SETTINGS_CHANGED = 'settings_changed',
  USER_REGISTERED = 'user_registered',
  NEWSLETTER_SUBSCRIBED = 'newsletter_subscribed',
}

export interface NotificationData {
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  userId?: string;
  userEmail?: string;
  userName?: string;
}

// Log activity to database
export async function logActivity(data: NotificationData): Promise<void> {
  const pool = getPool();
  const id = generateUUID();

  try {
    await pool.from('activity_logs').insert({
      id,
      user_id: data.userId || null,
      action: data.type,
      entity_type: data.entityType || null,
      entity_id: data.entityId || null,
      metadata: JSON.stringify(data.metadata || {}),
      ip_address: null,
    });
  } catch (error) {
    logger.error('Failed to log activity', { error, data });
  }
}

// Send admin notification
export async function sendAdminNotification(data: NotificationData): Promise<void> {
  try {
    await mailService.sendAdminNotification(
      getNotificationTypeLabel(data.type),
      data.title,
      data.message,
      data.metadata,
    );
    logger.info('Admin notification sent', { type: data.type, title: data.title });
  } catch (error) {
    logger.error('Failed to send admin notification', { error, data });
  }
}

// Notify admin about new comment
export async function notifyNewComment(
  postTitle: string,
  authorName: string,
  authorEmail: string,
  comment: string,
  postId: string,
): Promise<void> {
  const message = `"${authorName}" (${authorEmail}) yeni bir yorum ekledi:\n\n"${postTitle}" yazısına:\n\n${comment.substring(0, 200)}${comment.length > 200 ? '...' : ''}`;

  await Promise.all([
    sendAdminNotification({
      type: NotificationType.COMMENT_ADDED,
      title: 'Yeni Yorum Eklendi',
      message,
      entityType: 'blog_post',
      entityId: postId,
      metadata: { postTitle, authorName, authorEmail, comment },
    }),
    logActivity({
      type: NotificationType.COMMENT_ADDED,
      title: 'Yeni Yorum Eklendi',
      message,
      entityType: 'blog_post',
      entityId: postId,
      metadata: { postTitle, authorName },
      userName: authorName,
      userEmail: authorEmail,
    }),
  ]);
}

// Notify admin about new message
export async function notifyNewMessage(
  name: string,
  email: string,
  subject: string,
  message: string,
): Promise<void> {
  const fullMessage = `"${name}" (${email}) yeni bir mesaj gönderdi:\n\nKonu: ${subject}\n\nMesaj:\n${message}`;

  await Promise.all([
    sendAdminNotification({
      type: NotificationType.MESSAGE_RECEIVED,
      title: 'Yeni Mesaj Geldi',
      message: fullMessage,
      entityType: 'feedback',
      metadata: { name, email, subject, message },
    }),
    logActivity({
      type: NotificationType.MESSAGE_RECEIVED,
      title: 'Yeni Mesaj Geldi',
      message: fullMessage,
      entityType: 'feedback',
      metadata: { name, email, subject },
    }),
  ]);
}

// Notify admin about new calculation
export async function notifyNewCalculation(
  title: string,
  categoryName: string,
  authorName: string,
  calculationId: string,
): Promise<void> {
  const message = `"${authorName}" yeni bir hesaplama oluşturdu:\n\n"${title}"\nKategori: ${categoryName}`;

  await Promise.all([
    sendAdminNotification({
      type: NotificationType.CALCULATION_CREATED,
      title: 'Yeni Hesaplama Oluşturuldu',
      message,
      entityType: 'calculation',
      entityId: calculationId,
      metadata: { title, categoryName, authorName },
    }),
    logActivity({
      type: NotificationType.CALCULATION_CREATED,
      title: 'Yeni Hesaplama Oluşturuldu',
      message,
      entityType: 'calculation',
      entityId: calculationId,
      metadata: { title, categoryName },
    }),
  ]);
}

// Notify admin about new blog post
export async function notifyNewBlogPost(
  title: string,
  authorName: string,
  published: boolean,
  postId: string,
): Promise<void> {
  const message = `"${authorName}" yeni bir blog yazısı oluşturdu:\n\n"${title}"\nDurum: ${published ? 'Yayınlandı' : 'Taslak'}`;

  await Promise.all([
    sendAdminNotification({
      type: NotificationType.BLOG_POST_CREATED,
      title: 'Yeni Blog Yazısı',
      message,
      entityType: 'blog_post',
      entityId: postId,
      metadata: { title, authorName, published },
    }),
    logActivity({
      type: NotificationType.BLOG_POST_CREATED,
      title: 'Yeni Blog Yazısı',
      message,
      entityType: 'blog_post',
      entityId: postId,
      metadata: { title, published },
    }),
  ]);
}

// Notify admin about category changes
export async function notifyCategoryChange(
  action: 'created' | 'deleted',
  categoryName: string,
  categoryId?: string,
): Promise<void> {
  const type =
    action === 'created' ? NotificationType.CATEGORY_CREATED : NotificationType.CATEGORY_DELETED;
  const message =
    action === 'created'
      ? `Yeni kategori oluşturuldu: "${categoryName}"`
      : `Kategori silindi: "${categoryName}"`;

  await Promise.all([
    sendAdminNotification({
      type,
      title: action === 'created' ? 'Yeni Kategori' : 'Kategori Silindi',
      message,
      entityType: 'category',
      entityId: categoryId,
      metadata: { categoryName, action },
    }),
    logActivity({
      type,
      title: action === 'created' ? 'Yeni Kategori' : 'Kategori Silindi',
      message,
      entityType: 'category',
      entityId: categoryId,
      metadata: { categoryName, action },
    }),
  ]);
}

// Notify admin about settings change
export async function notifySettingsChange(
  settingKey: string,
  oldValue: unknown,
  newValue: unknown,
  adminName: string,
): Promise<void> {
  const message = `"${adminName}" site ayarlarını değiştirdi:\n\nAyarlar: ${settingKey}`;

  await Promise.all([
    sendAdminNotification({
      type: NotificationType.SETTINGS_CHANGED,
      title: 'Site Ayarları Değiştirildi',
      message,
      entityType: 'settings',
      metadata: { settingKey, oldValue, newValue, adminName },
    }),
    logActivity({
      type: NotificationType.SETTINGS_CHANGED,
      title: 'Site Ayarları Değiştirildi',
      message,
      entityType: 'settings',
      metadata: { settingKey, oldValue, newValue },
    }),
  ]);
}

// Get notification type label
function getNotificationTypeLabel(type: NotificationType): string {
  const labels: Record<NotificationType, string> = {
    [NotificationType.COMMENT_ADDED]: 'Yorum Bildirimi',
    [NotificationType.MESSAGE_RECEIVED]: 'Mesaj Bildirimi',
    [NotificationType.CALCULATION_CREATED]: 'Hesaplama Bildirimi',
    [NotificationType.BLOG_POST_CREATED]: 'Blog Bildirimi',
    [NotificationType.CATEGORY_CREATED]: 'Kategori Bildirimi',
    [NotificationType.CATEGORY_DELETED]: 'Kategori Silme Bildirimi',
    [NotificationType.SETTINGS_CHANGED]: 'Ayarlar Bildirimi',
    [NotificationType.USER_REGISTERED]: 'Kullanıcı Kayıt Bildirimi',
    [NotificationType.NEWSLETTER_SUBSCRIBED]: 'Bülten Abonelik Bildirimi',
  };
  return labels[type] || 'Genel Bildirim';
}

export const notificationService = {
  logActivity,
  sendAdminNotification,
  notifyNewComment,
  notifyNewMessage,
  notifyNewCalculation,
  notifyNewBlogPost,
  notifyCategoryChange,
  notifySettingsChange,
  NotificationType,
};

export default notificationService;
