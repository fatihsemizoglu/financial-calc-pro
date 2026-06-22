import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Switch } from '../../components/ui/switch';

beforeAll(() => {
  if (!HTMLElement.prototype.hasPointerCapture) {
    HTMLElement.prototype.hasPointerCapture = () => false;
    HTMLElement.prototype.releasePointerCapture = () => {};
    HTMLElement.prototype.scrollIntoView = () => {};
  }
});

describe('Switch component', () => {
  it('should render a switch button', () => {
    render(<Switch aria-label="Toggle" data-testid="switch" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('should be unchecked by default', () => {
    render(<Switch aria-label="Toggle" data-testid="switch" />);
    const sw = screen.getByRole('switch');
    expect(sw.getAttribute('data-state')).toBe('unchecked');
    expect(sw.getAttribute('aria-checked')).toBe('false');
  });

  it('should be checked when defaultChecked=true', () => {
    render(<Switch aria-label="Toggle" defaultChecked />);
    const sw = screen.getByRole('switch');
    expect(sw.getAttribute('data-state')).toBe('checked');
    expect(sw.getAttribute('aria-checked')).toBe('true');
  });

  it('should toggle when clicked', () => {
    const onCheckedChange = vi.fn();
    render(
      <Switch aria-label="Toggle" onCheckedChange={onCheckedChange} />,
    );

    fireEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('should toggle from checked to unchecked', () => {
    const onCheckedChange = vi.fn();
    render(
      <Switch aria-label="Toggle" defaultChecked onCheckedChange={onCheckedChange} />,
    );

    fireEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it('should apply custom className', () => {
    const { container } = render(<Switch className="custom-class" />);
    const root = container.querySelector('button');
    expect(root?.className).toContain('custom-class');
  });

  it('should support disabled state', () => {
    render(<Switch disabled aria-label="Toggle" />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });

  it('should support controlled mode', () => {
    const { rerender } = render(<Switch checked={false} aria-label="Toggle" />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');

    rerender(<Switch checked={true} aria-label="Toggle" />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });
});
