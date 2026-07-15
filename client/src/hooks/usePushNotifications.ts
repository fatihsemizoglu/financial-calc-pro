import { useState, useEffect, useCallback, useRef } from 'react';
import logger from '@/lib/logger';
import { apiRequest } from '@/lib/queryClient';

interface PushSubscriptionInfo {
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface UsePushNotificationsReturn {
  permission: NotificationPermission | null;
  isSubscribed: boolean;
  isSubscribing: boolean;
  isSupported: boolean;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  error: string | null;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getDeviceLabel(): string {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'Android';
  if (/iPad|iPhone|iPod/.test(ua)) return 'iOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Unknown';
}

export function usePushNotifications(): UsePushNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const mountedRef = useRef(true);

  const isSupported =
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

   useEffect(() => {
     if (!isSupported) return;

     if (typeof Notification !== 'undefined') {
       setPermission(Notification.permission);
     }

     navigator.serviceWorker.getRegistration().then(async (reg) => {
       // Update SW registration to get latest version
       if (reg) {
         try {
           await reg.update();
         } catch {
           // Ignore update errors
         }
       }
       registrationRef.current = reg ?? null;
       if (reg) {
         reg.pushManager.getSubscription().then((sub) => {
           if (mountedRef.current) {
             setIsSubscribed(!!sub);
           }
         });
       }
     });
   }, [isSupported]);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      setError('Bu tarayıcı bildirimleri desteklemiyor.');
      return false;
    }

    setIsSubscribing(true);
    setError(null);

    try {
      if (typeof Notification === 'undefined') {
        setError('Bu tarayıcı bildirimleri desteklemiyor.');
        setIsSubscribing(false);
        return false;
      }

      let currentPermission = Notification.permission;
      if (currentPermission === 'denied') {
        setError('Bildirim izni reddedildi. Lütfen tarayıcı ayarlarından izin verin.');
        setIsSubscribing(false);
        return false;
      }

      if (currentPermission === 'default') {
        currentPermission = await Notification.requestPermission();
        if (mountedRef.current) {
          setPermission(currentPermission);
        }
        if (currentPermission !== 'granted') {
          setIsSubscribing(false);
          return false;
        }
      }

      let reg = registrationRef.current;
      if (!reg) {
        const registered = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        reg = registered;
        registrationRef.current = registered;
      }

      const vapidResp = await fetch('/api/notifications/vapid-public-key');
      if (!vapidResp.ok) {
        throw new Error('Sunucu VAPID anahtarına ulaşılamıyor.');
      }
      const { publicKey } = await vapidResp.json();

      let subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
        });
      }

      const subJson = subscription.toJSON();
      const keys = subJson.keys as { p256dh: string; auth: string } | undefined;
      const info: PushSubscriptionInfo = {
        endpoint: subJson.endpoint ?? '',
        p256dh: keys?.p256dh ?? '',
        auth: keys?.auth ?? '',
      };

      await apiRequest('POST', '/api/notifications/subscribe', {
        ...info,
        deviceLabel: getDeviceLabel(),
        userAgent: navigator.userAgent.slice(0, 200),
      });

      if (mountedRef.current) {
        setIsSubscribed(true);
        setIsSubscribing(false);
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bildirim aboneliği başarısız.';
      logger.error('[PushNotifications] Subscribe error:', message);
      if (mountedRef.current) {
        setError(message);
        setIsSubscribing(false);
      }
      return false;
    }
  }, [isSupported]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;

    setIsSubscribing(true);
    setError(null);

    try {
      const reg = registrationRef.current || (await navigator.serviceWorker.getRegistration());
      if (!reg) {
        setIsSubscribing(false);
        return true;
      }

      const subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        if (mountedRef.current) {
          setIsSubscribed(false);
          setIsSubscribing(false);
        }
        return true;
      }

      const endpoint = subscription.endpoint;

      await apiRequest(
        'DELETE',
        `/api/notifications/subscribe?endpoint=${encodeURIComponent(endpoint)}`,
      );

      await subscription.unsubscribe();

      if (mountedRef.current) {
        setIsSubscribed(false);
        setIsSubscribing(false);
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Abonelik iptal edilemedi.';
      logger.error('[PushNotifications] Unsubscribe error:', message);
      if (mountedRef.current) {
        setError(message);
        setIsSubscribing(false);
      }
      return false;
    }
  }, [isSupported]);

  return {
    permission,
    isSubscribed,
    isSubscribing,
    isSupported,
    subscribe,
    unsubscribe,
    error,
  };
}
