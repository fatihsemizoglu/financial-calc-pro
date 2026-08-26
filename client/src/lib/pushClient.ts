/**
 * Push Notification Client Helper
 *
 * Browser-side Web Push operations: permission handling, service worker
 * subscription management and VAPID key conversion. Pure browser APIs —
 * no React dependencies, so it is easy to unit test and reuse.
 */
import { db } from './api';

export const DEFAULT_PREFERENCES = {
  push_enabled: true,
  cat_central_bank: true,
  cat_tax_reminders: true,
  cat_legal_updates: true,
  cat_market_news: true,
  cat_calculation_updates: true,
  cat_blog_posts: true,
  cat_marketing: false,
  quiet_hours_enabled: false,
  quiet_hours_start: '22:00',
  quiet_hours_end: '08:00',
  timezone: 'Europe/Istanbul',
} as const;

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** Convert a base64url VAPID public key into the Uint8Array the PushManager expects. */
export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getRegistration(): Promise<ServiceWorkerRegistration> {
  if (!isPushSupported()) throw new Error('Bu tarayıcı push bildirimleri desteklemiyor.');
  // sw.js is served from /public — wait until it is active or register it.
  let registration = await navigator.serviceWorker.getRegistration('/');
  if (!registration) {
    registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }
  await navigator.serviceWorker.ready;
  return registration;
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  try {
    const registration = await getRegistration();
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

/**
 * Full enable flow: ask permission → subscribe via SW → persist on server.
 * Throws with a user-friendly Turkish message on failure.
 */
export async function enablePushNotifications(deviceLabel?: string): Promise<PushSubscription> {
  const registration = await getRegistration();

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(
      permission === 'denied'
        ? 'Bildirim izni reddedildi. Tarayıcı ayarlarından izin vermeniz gerekiyor.'
        : 'Bildirim izni verilmedi.',
    );
  }

  const { publicKey } = await db.notifications.getVapidPublicKey();
  const applicationServerKey = urlBase64ToUint8Array(publicKey);

  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey as BufferSource,
    }));

  const json = subscription.toJSON();
  const p256dh = json.keys?.p256dh ?? '';
  const auth = json.keys?.auth ?? '';
  if (!p256dh || !auth) {
    throw new Error('Abonelik anahtarları alınamadı. Lütfen tekrar deneyin.');
  }

  await db.notifications.subscribe({
    endpoint: subscription.endpoint,
    p256dh,
    auth,
    userAgent: navigator.userAgent,
    deviceLabel,
  });

  return subscription;
}

/** Disable flow: remove from server then unsubscribe locally. */
export async function disablePushNotifications(): Promise<void> {
  const registration = await getRegistration();
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return;

  try {
    await db.notifications.unsubscribe(subscription.endpoint);
  } finally {
    await subscription.unsubscribe();
  }
}
