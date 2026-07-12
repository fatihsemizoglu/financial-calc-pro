/**
 * WebSocket Hook - DISABLED
 * WebSocket/SSE is not supported on Vercel serverless deployment.
 */
export interface RealtimeMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}

export function useRealtime() {
  return {
    isConnected: false,
    isConnecting: false,
    isReconnecting: false,
    messages: [],
    send: () => {},
    disconnect: () => {},
    reconnect: () => {},
  };
}

// Alias for backwards compatibility
export const useWebSocket = useRealtime;
