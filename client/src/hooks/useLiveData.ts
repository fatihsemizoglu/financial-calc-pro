/**
 * Live Data Hook - DISABLED
 * WebSocket/SSE is not supported on Vercel serverless deployment.
 */
export function useLiveData() {
  return {
    isConnected: false,
    data: null,
    error: null,
    refetch: () => {},
  };
}
