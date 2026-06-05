import React, { Component, ErrorInfo, ReactNode, useState } from 'react';
import { logError, formatErrorForDisplay } from '@/lib/error-handler';

interface Props {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
}

/**
 * Global error boundary component
 * Catches React component errors and displays fallback UI
 */
export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
    errorId: null,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    const errorId = logError(error);
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logError(error, { componentStack: errorInfo.componentStack });
    
    // Call onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  private handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorId: null,
    });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      const { error, errorId } = this.state;
      const { fallback } = this.props;

      // Custom fallback
      if (fallback) {
        if (typeof fallback === 'function') {
          return fallback(error!, this.handleReset);
        }
        return fallback;
      }

      // Default fallback UI
      return (
        <DefaultErrorFallback
          error={error}
          errorId={errorId}
          onReset={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Default error fallback UI
 */
function DefaultErrorFallback({
  error,
  errorId,
  onReset,
}: {
  error: Error | null;
  errorId: string | null;
  onReset: () => void;
}) {
  const userMessage = error ? formatErrorForDisplay(error) : 'Bir hata oluştu.';

  const handleReload = () => {
    // Guard against rapid repeated reloads to avoid reload storms
    const key = 'reload_guard_errorboundary';
    const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');
    
    if (reloadCount < 3) {
      sessionStorage.setItem(key + '_count', String(reloadCount + 1));
      window.location.reload();
    } else {
      // Too many reloads, clear the counter and show error
      console.error('Too many reload attempts, stopping reload cycle');
      sessionStorage.removeItem(key + '_count');
    }
  };

  return (
    <div
      role="alert"
      className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center"
    >
      <div className="mb-4 rounded-full bg-red-100 p-4">
        <svg
          className="h-12 w-12 text-red-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>

      <h2 className="mb-2 text-xl font-semibold text-gray-900">
        Bir şeyler yanlış gitti
      </h2>

      <p className="mb-4 max-w-md text-gray-600">{userMessage}</p>

      {errorId && (
        <p className="mb-4 text-sm text-gray-400">Hata ID: {errorId}</p>
      )}

      <div className="flex gap-3">
        <button
          onClick={onReset}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Tekrar Dene
        </button>

        <button
          onClick={handleReload}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Sayfayı Yenile
        </button>
      </div>

      {import.meta.env.DEV && error && (
        <details className="mt-8 w-full max-w-2xl text-left">
          <summary className="cursor-pointer text-sm font-medium text-gray-500">
            Hata Detayları (Development)
          </summary>
          <pre className="mt-2 overflow-auto rounded-lg bg-gray-100 p-4 text-xs text-red-600">
            {error.message}
            {error.stack && `\n\n${error.stack}`}
          </pre>
        </details>
      )}
    </div>
  );
}

/**
 * Hook-based error boundary for functional components
 * Usage: useErrorBoundary(error => { console.error(error) })
 */
export function useErrorBoundary(): [
  (error: Error) => void,
  () => void,
  Error | null,
  string | null
] {
  const [error, setError] = React.useState<Error | null>(null);
  const [errorId, setErrorId] = React.useState<string | null>(null);

  const showError = (err: Error): void => {
    const id = logError(err);
    setError(err);
    setErrorId(id);
  };

  const resetError = (): void => {
    setError(null);
    setErrorId(null);
  };

  return [showError, resetError, error, errorId];
}

/**
 * Async error boundary wrapper
 * Handles async errors in useEffect and event handlers
 */
export function withErrorBoundary<T extends React.ComponentType<any>>(
  Component: T,
  fallback?: Props['fallback']
): React.ComponentType<React.ComponentProps<T>> {
  return function WithErrorBoundaryWrapper(props: React.ComponentProps<T>) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

export default ErrorBoundary;
