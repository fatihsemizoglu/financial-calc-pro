// Notification Types
// ==================

export interface Comment {
  id: number;
  user_id: number;
  username: string;
  content: string;
  post_id: number;
  created_at: Date;
}

export interface Message {
  id: number;
  sender_id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  content: string;
  created_at: Date;
}

export interface Calculation {
  id: number;
  user_id: number;
  type: string;
  name: string;
  created_at: Date;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  author: string;
  created_at: Date;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface AdminNotification {
  id: number;
  subject: string;
  message: string;
  metadata?: Record<string, any>;
  is_read: boolean;
  created_at: Date;
}

// Category action types (only created and deleted for notifications)
export type CategoryNotificationAction = 'created' | 'deleted';

// Event types for different notification scenarios
export interface CommentCreatedEvent {
  type: 'comment_created';
  comment: Comment;
  postTitle: string;
}

export interface MessageReceivedEvent {
  type: 'message_received';
  message: Message;
}

export interface CalculationCreatedEvent {
  type: 'calculation_created';
  calculation: Calculation;
}

export interface BlogCreatedEvent {
  type: 'blog_created';
  post: BlogPost;
}

export interface CategoryChangedEvent {
  type: 'category_changed';
  action: CategoryNotificationAction;
  category: Category;
}

export interface SettingsChangedEvent {
  type: 'settings_changed';
  adminUser: User;
  changes: Record<string, any>;
}

export type AdminNotificationEvent =
  | CommentCreatedEvent
  | MessageReceivedEvent
  | CalculationCreatedEvent
  | BlogCreatedEvent
  | CategoryChangedEvent
  | SettingsChangedEvent;
