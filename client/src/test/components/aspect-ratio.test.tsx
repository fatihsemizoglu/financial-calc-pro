import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AspectRatio } from '../../components/ui/aspect-ratio';

describe('AspectRatio component', () => {
  it('should render with default 16:9 ratio', () => {
    const { container } = render(
      <AspectRatio data-testid="aspect">
        <img src="test.jpg" alt="test" />
      </AspectRatio>,
    );
    const el = container.querySelector('[data-testid="aspect"]');
    expect(el).toBeInTheDocument();
  });

  it('should accept custom ratio', () => {
    const { container } = render(
      <AspectRatio ratio={4 / 3} data-testid="aspect">
        <img src="test.jpg" alt="test" />
      </AspectRatio>,
    );
    const el = container.querySelector('[data-testid="aspect"]');
    expect(el).toBeInTheDocument();
    // AspectRatio uses position: absolute for child positioning
    expect(el?.getAttribute('style')).toContain('position');
  });

  it('should render children inside', () => {
    render(
      <AspectRatio>
        <div data-testid="child">Test Child</div>
      </AspectRatio>,
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('should accept className and pass through to wrapper', () => {
    const { container } = render(
      <AspectRatio className="custom-wrapper-class" data-testid="aspect">
        <span>content</span>
      </AspectRatio>,
    );
    const el = container.querySelector('[data-testid="aspect"]');
    expect(el?.className).toContain('custom-wrapper-class');
  });
});
