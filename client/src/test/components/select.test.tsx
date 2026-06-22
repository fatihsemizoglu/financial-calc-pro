import { describe, it, expect, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../../components/ui/select';

// ResizeObserver must be a class constructor for Radix UI
beforeAll(() => {
  if (typeof window !== 'undefined' && typeof ResizeObserver === 'function') {
    const originalResizeObserver = (window as any).ResizeObserver;
    if (originalResizeObserver && !originalResizeObserver.toString().startsWith('class')) {
      (window as any).ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  }
});

describe('Select component', () => {
  it('should render a trigger button', () => {
    render(
      <Select>
        <SelectTrigger data-testid="trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByTestId('trigger')).toBeInTheDocument();
  });

  it('should display the placeholder initially', () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });

  it('should apply trigger styles', () => {
    render(
      <Select>
        <SelectTrigger data-testid="trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    );
    const trigger = screen.getByTestId('trigger');
    expect(trigger.className).toContain('flex');
    expect(trigger.className).toContain('h-9');
    expect(trigger.className).toContain('w-full');
  });

  it('should support disabled state', () => {
    render(
      <Select disabled>
        <SelectTrigger data-testid="trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByTestId('trigger')).toBeDisabled();
  });

  it('should accept custom className on trigger', () => {
    render(
      <Select>
        <SelectTrigger className="custom-class" data-testid="trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    );
    const trigger = screen.getByTestId('trigger');
    expect(trigger.className).toContain('custom-class');
  });
});
