import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Slider } from '../../components/ui/slider';

beforeAll(() => {
  if (!HTMLElement.prototype.hasPointerCapture) {
    HTMLElement.prototype.hasPointerCapture = () => false;
    HTMLElement.prototype.releasePointerCapture = () => {};
    HTMLElement.prototype.scrollIntoView = () => {};
  }
  if (typeof ResizeObserver === 'function') {
    const original = (window as any).ResizeObserver;
    if (original && !original.toString().startsWith('class')) {
      (window as any).ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  }
});

describe('Slider component', () => {
  it('should render a slider', () => {
    render(<Slider defaultValue={[50]} aria-label="Volume" />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <Slider defaultValue={[50]} className="custom-class" aria-label="Volume" />,
    );
    const root = container.querySelector('[role="group"]') || container.firstChild;
    expect(root).toBeDefined();
    expect((root as Element).className).toContain('custom-class');
  });

  it('should support default value', () => {
    render(<Slider defaultValue={[75]} aria-label="Volume" />);
    const slider = screen.getByRole('slider');
    expect(slider.getAttribute('aria-valuenow')).toBe('75');
  });

  it('should support min and max', () => {
    render(<Slider defaultValue={[25]} min={0} max={100} aria-label="Volume" />);
    const slider = screen.getByRole('slider');
    expect(slider.getAttribute('aria-valuemin')).toBe('0');
    expect(slider.getAttribute('aria-valuemax')).toBe('100');
  });

  it('should support disabled state', () => {
    render(<Slider defaultValue={[50]} disabled aria-label="Volume" />);
    // Disabled state is reflected on the Root element via data-disabled
    const slider = document.querySelector('[role="slider"]');
    expect(slider).toBeDefined();
    // Either the slider or its parent should indicate disabled state
    const root = document.querySelector('[data-disabled]');
    expect(root).toBeTruthy();
  });

  it('should support controlled mode', () => {
    const { rerender } = render(<Slider value={[30]} aria-label="Volume" />);
    expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('30');

    rerender(<Slider value={[80]} aria-label="Volume" />);
    expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('80');
  });

  it('should support step', () => {
    render(<Slider defaultValue={[0]} step={5} min={0} max={100} aria-label="Volume" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
  });
});
