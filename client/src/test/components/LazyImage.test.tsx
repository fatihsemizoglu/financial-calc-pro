import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LazyImage } from '../../components/LazyImage';

describe('LazyImage component', () => {
  let originalIntersectionObserver: typeof IntersectionObserver;

  beforeEach(() => {
    // Mock IntersectionObserver that fires intersecting=true on construction
    class MockIntersectionObserver {
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
      constructor(cb: IntersectionObserverCallback, _opts?: IntersectionObserverInit) {
        // Fire intersecting on next tick (use microtask to avoid setTimeout overload issues)
        const entry = { isIntersecting: true } as IntersectionObserverEntry;
        const observer = this as unknown as IntersectionObserver;
        queueMicrotask(() => {
          cb([entry], observer);
        });
      }
    }
    originalIntersectionObserver = global.IntersectionObserver;
    (global as any).IntersectionObserver = MockIntersectionObserver;

    // Mock Image to immediately trigger onload
    const originalImage = global.Image;
    (global as any).Image = class FakeImage {
      src = '';
      srcset = '';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor() {
        setTimeout(() => this.onload?.(), 0);
      }
    };
    return () => {
      (global as any).Image = originalImage;
    };
  });

  afterEach(() => {
    global.IntersectionObserver = originalIntersectionObserver;
  });

  it('should render with src and alt', async () => {
    render(<LazyImage src="/test.jpg" alt="Test image" />);
    // Wait for IO callback + image load
    await new Promise((r) => setTimeout(r, 10));
    expect(screen.getByAltText('Test image')).toBeInTheDocument();
  });

  it('should set loading="eager" when eager=true', () => {
    render(<LazyImage src="/test.jpg" alt="Test" eager />);
    expect(screen.getByAltText('Test')).toHaveAttribute('loading', 'eager');
  });

  it('should set loading="lazy" by default', async () => {
    render(<LazyImage src="/test.jpg" alt="Test" />);
    await new Promise((r) => setTimeout(r, 10));
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('should generate srcset from widths prop', async () => {
    render(<LazyImage src="/test.jpg" alt="Test" widths={[400, 800]} />);
    await new Promise((r) => setTimeout(r, 10));
    const img = screen.getByAltText('Test');
    expect(img.getAttribute('srcset')).toContain('test-400.jpg 400w');
    expect(img.getAttribute('srcset')).toContain('test-800.jpg 800w');
  });

  it('should apply aspect-ratio style', () => {
    const { container } = render(
      <LazyImage src="/test.jpg" alt="Test" aspectRatio="16/9" />,
    );
    const wrapper = container.querySelector('div');
    expect(wrapper?.style.aspectRatio).toBe('16/9');
  });

  it('should accept numeric aspect ratio', () => {
    const { container } = render(
      <LazyImage src="/test.jpg" alt="Test" aspectRatio={1.5} />,
    );
    const wrapper = container.querySelector('div');
    expect(wrapper?.style.aspectRatio).toBe('1.5');
  });

  it('should merge className', () => {
    const { container } = render(
      <LazyImage src="/test.jpg" alt="Test" className="custom-class" />,
    );
    expect(container.querySelector('div')?.className).toContain('custom-class');
  });
});
