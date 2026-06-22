import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Label } from '../../components/ui/label';

describe('Label component', () => {
  it('should render a label element', () => {
    render(<Label data-testid="label">Username</Label>);
    const el = screen.getByTestId('label');
    expect(el.tagName).toBe('LABEL');
    expect(el).toHaveTextContent('Username');
  });

  it('should apply default label classes', () => {
    const { container } = render(<Label>Test</Label>);
    const label = container.querySelector('label');
    expect(label?.className).toContain('text-sm');
    expect(label?.className).toContain('font-medium');
    expect(label?.className).toContain('leading-none');
  });

  it('should accept and merge custom className', () => {
    const { container } = render(<Label className="custom-class">Test</Label>);
    const label = container.querySelector('label');
    expect(label?.className).toContain('custom-class');
    expect(label?.className).toContain('text-sm');
  });

  it('should associate with form control via htmlFor', () => {
    render(
      <>
        <Label htmlFor="username-input">Username</Label>
        <input id="username-input" type="text" />
      </>,
    );
    const label = screen.getByText('Username');
    expect(label.getAttribute('for')).toBe('username-input');
  });

  it('should support peer-disabled styling', () => {
    const { container } = render(<Label>Test</Label>);
    const label = container.querySelector('label');
    expect(label?.className).toContain('peer-disabled:cursor-not-allowed');
    expect(label?.className).toContain('peer-disabled:opacity-70');
  });
});
