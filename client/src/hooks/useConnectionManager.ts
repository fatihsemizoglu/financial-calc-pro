/**
 * Connection Manager - DISABLED
 * WebSocket/SSE is not supported on Vercel serverless deployment.
 */
export function useConnectionManager() {
  return {
    isConnected: false,
    isConnecting: false,
    isReconnecting: false,
    isOnline: navigator.onLine,
    connectionType: 'none' as const,
    reconnectAttempts: 0,
    lastConnected: null,
    lastDisconnected: null,
    withRetry: async <T>(fn: () => Promise<T>): Promise<T> => fn(),
    queueForRetry: () => {},
  };
}
