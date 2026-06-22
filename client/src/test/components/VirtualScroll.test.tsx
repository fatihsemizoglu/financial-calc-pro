import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { VirtualScroll, VirtualCalculationList } from '../../components/VirtualScroll';

describe('VirtualScroll component', () => {
  // Mock ResizeObserver (jsdom doesn't have it)
  let originalResizeObserver: typeof ResizeObserver;
  let originalInnerHeight: number;

  beforeEach(() => {
    originalResizeObserver = global.ResizeObserver;
    originalInnerHeight = window.innerHeight;
    class MockResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    (global as any).ResizeObserver = MockResizeObserver;
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
  });

  afterEach(() => {
    (global as any).ResizeObserver = originalResizeObserver;
  });

  function makeItems(count: number) {
    return Array.from({ length: count }, (_, i) => ({
      id: `item-${i}`,
      data: { index: i },
      height: 80,
    }));
  }

  describe('basic rendering', () => {
    it('should render container with items', () => {
      const items = makeItems(5);
      render(
        <VirtualScroll
          items={items}
          renderItem={(item) => <div data-testid={`row-${item.id}`}>{item.data.index}</div>}
        />,
      );
      expect(screen.getByTestId('row-item-0')).toBeInTheDocument();
      expect(screen.getByTestId('row-item-1')).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const items = makeItems(3);
      const { container } = render(
        <VirtualScroll
          items={items}
          className="my-custom-class"
          renderItem={(item) => <div>{item.id}</div>}
        />,
      );
      expect(container.querySelector('.my-custom-class')).toBeInTheDocument();
    });

    it('should use default itemHeight of 80 when not specified', () => {
      const items = makeItems(3);
      render(<VirtualScroll items={items} renderItem={(item) => <div>{item.id}</div>} />);
      // Just verify no crash
      expect(screen.getByText('item-0')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('should show default empty state when no items', () => {
      render(<VirtualScroll items={[]} renderItem={() => <div>x</div>} />);
      expect(screen.getByText('Gösterilecek öğe yok')).toBeInTheDocument();
    });

    it('should show custom empty state when provided', () => {
      render(
        <VirtualScroll
          items={[]}
          emptyState={<div>Custom empty</div>}
          renderItem={() => <div>x</div>}
        />,
      );
      expect(screen.getByText('Custom empty')).toBeInTheDocument();
    });
  });

  describe('loading state', () => {
    it('should show loading state when isLoading=true', () => {
      render(
        <VirtualScroll
          items={[]}
          isLoading
          renderItem={() => <div>x</div>}
        />,
      );
      expect(screen.getByText('Veriler yükleniyor...')).toBeInTheDocument();
    });

    it('should show custom loading state when provided', () => {
      render(
        <VirtualScroll
          items={[]}
          isLoading
          loadingState={<div>Custom loading</div>}
          renderItem={() => <div>x</div>}
        />,
      );
      expect(screen.getByText('Custom loading')).toBeInTheDocument();
    });
  });

  describe('performance indicator', () => {
    it('should show rendered/total count', () => {
      const items = makeItems(100);
      render(
        <VirtualScroll
          items={items}
          renderItem={(item) => <div>{item.id}</div>}
        />,
      );
      // Should show rendered/total (rendered = end - start + 1, with overscan)
      // 100 items total, indicator should reflect that
      const text = screen.getByText(/\d+\/100/);
      expect(text).toBeInTheDocument();
    });
  });

  describe('scroll behavior', () => {
    it('should call onScroll when scrolling', () => {
      const onScroll = vi.fn();
      const items = makeItems(100);
      render(
        <VirtualScroll
          items={items}
          onScroll={onScroll}
          renderItem={(item) => <div>{item.id}</div>}
        />,
      );

      const scrollContainer = document.querySelector('.overflow-auto') as HTMLElement;
      expect(scrollContainer).toBeTruthy();

      act(() => {
        Object.defineProperty(scrollContainer, 'scrollTop', { value: 200, configurable: true });
        fireEvent.scroll(scrollContainer);
      });

      expect(onScroll).toHaveBeenCalled();
    });

    it('should handle scrollTop=0 (initial position)', () => {
      const items = makeItems(10);
      render(<VirtualScroll items={items} renderItem={(item) => <div>{item.id}</div>} />);
      // Just verify no crash on initial render
      expect(screen.getByText('item-0')).toBeInTheDocument();
    });
  });

  describe('container height', () => {
    it('should respect custom containerHeight', () => {
      const items = makeItems(3);
      const { container } = render(
        <VirtualScroll
          items={items}
          containerHeight={500}
          renderItem={(item) => <div>{item.id}</div>}
        />,
      );
      const scrollContainer = container.querySelector('.overflow-auto') as HTMLElement;
      expect(scrollContainer.style.height).toBe('500px');
    });
  });
});

describe('VirtualCalculationList', () => {
  let originalResizeObserver: typeof ResizeObserver | undefined;

  beforeEach(() => {
    class MockResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    (global as any).ResizeObserver = MockResizeObserver;
  });

  afterEach(() => {
    (global as any).ResizeObserver = originalResizeObserver;
  });

  it('should render calculations with title and slug', () => {
    const calculations = [
      { id: '1', title: 'Kredi', slug: 'kredi', featured: false },
      { id: '2', title: 'Maaş', slug: 'maas', featured: true },
    ];
    render(<VirtualCalculationList calculations={calculations} />);
    expect(screen.getByText('Kredi')).toBeInTheDocument();
    expect(screen.getByText('maas')).toBeInTheDocument();
  });

  it('should show "Öne Çıkan" badge for featured calculations', () => {
    const calculations = [{ id: '1', title: 'Test', slug: 'test', featured: true }];
    render(<VirtualCalculationList calculations={calculations} />);
    expect(screen.getByText('Öne Çıkan')).toBeInTheDocument();
  });

  it('should not show "Öne Çıkan" badge for non-featured', () => {
    const calculations = [{ id: '1', title: 'Test', slug: 'test', featured: false }];
    render(<VirtualCalculationList calculations={calculations} />);
    expect(screen.queryByText('Öne Çıkan')).not.toBeInTheDocument();
  });

  it('should call onEdit when Edit button is clicked', () => {
    const onEdit = vi.fn();
    const calculations = [{ id: '1', title: 'Test', slug: 'test', featured: false }];
    render(<VirtualCalculationList calculations={calculations} onEdit={onEdit} />);
    fireEvent.click(screen.getByText('Düzenle'));
    expect(onEdit).toHaveBeenCalledWith(calculations[0]);
  });

  it('should call onDelete when Delete button is clicked', () => {
    const onDelete = vi.fn();
    const calculations = [{ id: 'calc-1', title: 'Test', slug: 'test', featured: false }];
    render(<VirtualCalculationList calculations={calculations} onDelete={onDelete} />);
    fireEvent.click(screen.getByText('Sil'));
    expect(onDelete).toHaveBeenCalledWith('calc-1');
  });

  it('should show empty state when no calculations', () => {
    render(<VirtualCalculationList calculations={[]} />);
    expect(screen.getByText('Henüz hesaplama eklenmemiş')).toBeInTheDocument();
  });

  it('should apply className', () => {
    const { container } = render(
      <VirtualCalculationList calculations={[]} className="my-list" />,
    );
    expect(container.querySelector('.my-list')).toBeInTheDocument();
  });
});
