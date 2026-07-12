/**
 * Realtime Activity Log Hook - DISABLED
 * WebSocket/SSE is not supported on Vercel serverless deployment.
 */
export function useRealtimeActivityLog() {
  return {
    isConnected: false,
    activities: [],
    error: null,
  };
}
