import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../../components/ui/input';

describe('Input component', () => {
  it('should render an input element', () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('should accept value and onChange', () => {
    const handleChange = vi.fn();
    render(<Input value="hello" onChange={handleChange} />);
    const input = screen.getByDisplayValue('hello');
    fireEvent.change(input, { target: { value: 'world' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('should apply custom className', () => {
    const { container } = render(<Input className="custom-class" />);
    const input = container.querySelector('input');
    expect(input?.className).toContain('custom-class');
  });

  it('should support type password', () => {
    render(<Input type="password" data-testid="pwd" />);
    const input = screen.getByTestId('pwd');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should support disabled state', () => {
    render(<Input disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('should support aria-invalid for error states', () => {
    render(<Input aria-invalid="true" data-testid="invalid" />);
    const input = screen.getByTestId('invalid');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('should forward ref', () => {
    const ref = vi.fn();
    render(<Input ref={ref} data-testid="ref-input" />);
    expect(ref).toHaveBeenCalled();
  });

  it('should pass through name attribute', () => {
    render(<Input name="username" data-testid="named" />);
    const input = screen.getByTestId('named');
    expect(input).toHaveAttribute('name', 'username');
  });
});
