import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useVirtualInfiniteScroll } from '../../components/VirtualScroll';

describe('useVirtualInfiniteScroll', () => {
  let originalFetch: typeof fetch;

  beforeEach(() => {
    originalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('should initialize with empty items and hasMore=true', () => {
    // Use a never-resolving fetch so the initial useEffect doesn't complete
    global.fetch = vi.fn().mockImplementation(
      () => new Promise(() => {}), // never resolves
    );

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    expect(result.current.items).toEqual([]);
    expect(result.current.isLoading).toBe(true); // initial load triggered
    expect(result.current.hasMore).toBe(true);
  });

  it('should fetch items on mount', async () => {
    const mockData = [
      { id: '1', title: 'Item 1' },
      { id: '2', title: 'Item 2' },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue(mockData),
    });

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    await waitFor(() => {
      expect(result.current.items.length).toBe(2);
    });

    expect(global.fetch).toHaveBeenCalledWith('/api/test?page=1&limit=10');
    expect(result.current.items).toEqual(mockData);
  });

  it('should set hasMore=false when response is smaller than pageSize', async () => {
    const mockData = [{ id: '1' }]; // only 1 item, less than pageSize

    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue(mockData),
    });

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    await waitFor(() => {
      expect(result.current.hasMore).toBe(false);
    });
  });

  it('should not load more when already loading', async () => {
    let resolveFetch: any;
    global.fetch = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    // First fetch is in progress
    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    // Try to load more
    await act(async () => {
      await result.current.loadMore();
    });

    // Should still only be 1 fetch attempt
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Cleanup: resolve the pending fetch
    resolveFetch({ json: () => Promise.resolve([]) });
  });

  it('should not load more when hasMore=false', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue([{ id: '1' }]), // less than pageSize
    });

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    await waitFor(() => {
      expect(result.current.hasMore).toBe(false);
    });

    // Try to load more
    await act(async () => {
      await result.current.loadMore();
    });

    // Should not fetch again
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('should handle fetch error gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should still have hasMore=true (not changed on error)
    expect(result.current.hasMore).toBe(true);
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should reset state when reset is called', async () => {
    const mockData = [
      { id: '1' },
      { id: '2' },
      { id: '3' },
    ];

    let page = 1;
    global.fetch = vi.fn().mockImplementation((url) => {
      return Promise.resolve({
        json: () => {
          // First call returns full page, subsequent return less than pageSize
          if (page === 1) {
            return Promise.resolve(mockData);
          }
          return Promise.resolve([]);
        },
      });
    });

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 3 }),
    );

    await waitFor(() => {
      expect(result.current.items.length).toBe(3);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.hasMore).toBe(true);
  });

  it('should expose handleScroll function', () => {
    global.fetch = vi.fn();

    const { result } = renderHook(() =>
      useVirtualInfiniteScroll({ queryKey: '/api/test', pageSize: 10 }),
    );

    expect(typeof result.current.handleScroll).toBe('function');
  });
});
