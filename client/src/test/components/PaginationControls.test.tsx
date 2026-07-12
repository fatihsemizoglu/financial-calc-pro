import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PaginationControls } from '../../pages/admin/dashboard/PaginationControls';

describe('PaginationControls', () => {
  it('should render nothing when totalPages <= 1', () => {
    const onPageChange = vi.fn();
    const { container } = render(
      <PaginationControls currentPage={1} totalPages={1} onPageChange={onPageChange} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render "Sayfa X / Y" indicator', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={3} totalPages={10} onPageChange={onPageChange} />,
    );
    expect(screen.getByText('Sayfa 3 / 10')).toBeInTheDocument();
  });

  it('should call onPageChange(currentPage-1) when prev button clicked', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={3} totalPages={10} onPageChange={onPageChange} />,
    );

    // Find the first button (ChevronLeft)
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]!);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('should call onPageChange(currentPage+1) when next button clicked', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={3} totalPages={10} onPageChange={onPageChange} />,
    );

    // The second button is ChevronRight
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]!);

    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('should disable prev button on first page', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={1} totalPages={5} onPageChange={onPageChange} />,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toBeDisabled();
  });

  it('should disable next button on last page', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={5} totalPages={5} onPageChange={onPageChange} />,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons[1]).toBeDisabled();
  });

  it('should not call onPageChange when prev disabled and clicked', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={1} totalPages={5} onPageChange={onPageChange} />,
    );
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]!);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('should not call onPageChange when next disabled and clicked', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={5} totalPages={5} onPageChange={onPageChange} />,
    );
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]!);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('should handle exactly 2 pages', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationControls currentPage={1} totalPages={2} onPageChange={onPageChange} />,
    );
    expect(screen.getByText('Sayfa 1 / 2')).toBeInTheDocument();
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toBeDisabled();
    expect(buttons[1]).not.toBeDisabled();
  });

  it('should navigate correctly with multiple page changes', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <PaginationControls currentPage={1} totalPages={10} onPageChange={onPageChange} />,
    );

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]!);
    expect(onPageChange).toHaveBeenLastCalledWith(2);

    rerender(<PaginationControls currentPage={2} totalPages={10} onPageChange={onPageChange} />);
    fireEvent.click(buttons[0]!);
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });
});
