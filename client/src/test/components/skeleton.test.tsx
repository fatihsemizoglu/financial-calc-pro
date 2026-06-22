import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton } from '../../components/ui/skeleton';

describe('Skeleton component', () => {
  it('should render a div with skeleton class', () => {
    render(<Skeleton data-testid="skeleton" />);
    const el = screen.getByTestId('skeleton');
    expect(el).toBeInTheDocument();
    expect(el.tagName).toBe('DIV');
  });

  it('should apply animate-pulse class by default', () => {
    const { container } = render(<Skeleton />);
    const div = container.querySelector('div');
    expect(div?.className).toContain('animate-pulse');
    expect(div?.className).toContain('rounded-md');
    expect(div?.className).toContain('bg-muted');
  });

  it('should accept and merge custom className', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);
    const div = container.querySelector('div');
    expect(div?.className).toContain('h-4');
    expect(div?.className).toContain('w-32');
    expect(div?.className).toContain('animate-pulse');
  });

  it('should pass through additional HTML attributes', () => {
    render(<Skeleton data-testid="skel" aria-label="Loading" />);
    const el = screen.getByTestId('skel');
    expect(el.getAttribute('aria-label')).toBe('Loading');
  });

  it('should support children content', () => {
    render(
      <Skeleton data-testid="skel">
        <span>Loading...</span>
      </Skeleton>,
    );
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
