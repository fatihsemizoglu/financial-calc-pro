// Newsletter Types
// ================

export interface NewsletterSubscriber {
  id: number;
  email: string;
  token: string;
  status: 'pending' | 'active' | 'unsubscribed';
  subscribed_at: Date;
  unsubscribed_at: Date | null;
  confirmed_at: Date | null;
}

export interface NewsletterCampaign {
  id: number;
  subject: string;
  content: string;
  sent_at: Date | null;
  recipient_count: number;
  status: 'draft' | 'sending' | 'sent' | 'failed';
}

export interface NewsletterStats {
  totalSubscribers: number;
  activeSubscribers: number;
  pendingSubscribers: number;
  unsubscribedCount: number;
  recentSubscribers: number;
}

export interface SubscribeParams {
  email: string;
}

export interface SubscribeResult {
  success: boolean;
  message: string;
}

export interface ConfirmResult {
  success: boolean;
  message: string;
}

export interface UnsubscribeResult {
  success: boolean;
  message: string;
}

export interface CampaignParams {
  subject: string;
  content: string;
}

export interface CampaignResult {
  success: boolean;
  message: string;
  campaignId?: number;
}

export interface StatsResult {
  success: boolean;
  data: NewsletterStats;
}
