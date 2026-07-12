/**
 * Realtime Context - DISABLED
 * WebSocket/SSE is not supported on Vercel serverless deployment.
 */
import { createContext, useContext, ReactNode } from 'react';

interface RealtimeMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}

interface RealtimeContextValue {
  isConnected: boolean;
  send: (message: RealtimeMessage) => void;
}

const RealtimeContext = createContext<RealtimeContextValue>({
  isConnected: false,
  send: () => {},
});

export function RealtimeProvider({ children }: { children: ReactNode }) {
  return (
    <RealtimeContext.Provider value={{ isConnected: false, send: () => {} }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtimeContext() {
  return useContext(RealtimeContext);
}
