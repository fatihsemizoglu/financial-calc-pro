import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PaginatedTableContent } from '../../components/PaginatedTableContent';

interface TestItem {
  id: string;
  name: string;
}

const sampleItems: TestItem[] = Array.from({ length: 100 }, (_, i) => ({
  id: `item-${i}`,
  name: `Item ${i}`,
}));

const toVirtualItem = (item: TestItem) => ({ id: item.id, data: item });

// Mock ResizeObserver (jsdom)
class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

// Install once
(global as any).ResizeObserver = MockResizeObserver;

describe('PaginatedTableContent', () => {
  it('should render items when below virtual scroll threshold', () => {
    const fewItems = sampleItems.slice(0, 10);
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={fewItems}
        currentPage={1}
        pageSize={10}
        totalPages={10}
        onPageChange={onPageChange}
        renderItem={(item) => <div data-testid={`item-${item.id}`}>{item.name}</div>}
        toVirtualItem={toVirtualItem}
      />,
    );

    expect(screen.getByTestId('item-item-0')).toBeInTheDocument();
    expect(screen.getByTestId('item-item-9')).toBeInTheDocument();
  });

  it('should show pagination when totalPages > 1', () => {
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={sampleItems.slice(0, 10)}
        currentPage={1}
        pageSize={10}
        totalPages={10}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
      />,
    );

    expect(screen.getByText('Sayfa 1 / 10')).toBeInTheDocument();
  });

  it('should hide pagination when showPagination=false', () => {
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={sampleItems.slice(0, 10)}
        currentPage={1}
        pageSize={10}
        totalPages={10}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
        showPagination={false}
      />,
    );

    expect(screen.queryByText(/Sayfa/)).not.toBeInTheDocument();
  });

  it('should not render pagination when totalPages = 1', () => {
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={sampleItems.slice(0, 5)}
        currentPage={1}
        pageSize={10}
        totalPages={1}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
      />,
    );

    expect(screen.queryByText(/Sayfa/)).not.toBeInTheDocument();
  });

  it('should pass correct page-relative index to renderItem', () => {
    const fewItems = sampleItems.slice(10, 20); // page 2 items
    const onPageChange = vi.fn();
    const renderItem = vi.fn((item: TestItem, index: number) => (
      <div data-testid={`row-${item.id}`}>
        {item.name}@{index}
      </div>
    ));

    render(
      <PaginatedTableContent
        items={fewItems}
        currentPage={2}
        pageSize={10}
        totalPages={10}
        onPageChange={onPageChange}
        renderItem={renderItem}
        toVirtualItem={toVirtualItem}
      />,
    );

    // First item should have index 10 (page 2 start)
    expect(renderItem).toHaveBeenCalled();
    const firstCall = renderItem.mock.calls[0];
    expect(firstCall?.[1]).toBe(10);
  });

  it('should call onPageChange when next page is clicked', () => {
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={sampleItems.slice(0, 10)}
        currentPage={1}
        pageSize={10}
        totalPages={10}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
      />,
    );

    const buttons = screen.getAllByRole('button');
    // Next button (right chevron)
    fireEvent.click(buttons[1]!);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('should show empty state when items is empty and not loading', () => {
    const onPageChange = vi.fn();

    render(
      <PaginatedTableContent
        items={[]}
        currentPage={1}
        pageSize={10}
        totalPages={1}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
        emptyState={<div>No items</div>}
      />,
    );

    expect(screen.getByText('No items')).toBeInTheDocument();
  });

  it('should enable virtual scroll when items exceed threshold', () => {
    const onPageChange = vi.fn();
    const largeList = Array.from({ length: 100 }, (_, i) => ({
      id: `v-${i}`,
      name: `V ${i}`,
    }));

    render(
      <PaginatedTableContent
        items={largeList}
        currentPage={1}
        pageSize={100}
        totalPages={1}
        onPageChange={onPageChange}
        renderItem={(item) => <div data-testid={`v-${item.id}`}>{item.name}</div>}
        toVirtualItem={(item) => ({ id: item.id, data: item })}
        virtualScrollThreshold={50}
      />,
    );

    // Virtual scroll should render some items (the visible ones)
    expect(screen.getByTestId('v-v-0')).toBeInTheDocument();
  });

  it('should accept custom className', () => {
    const onPageChange = vi.fn();
    const { container } = render(
      <PaginatedTableContent
        items={sampleItems.slice(0, 3)}
        currentPage={1}
        pageSize={10}
        totalPages={1}
        onPageChange={onPageChange}
        renderItem={(item) => <div>{item.name}</div>}
        toVirtualItem={toVirtualItem}
        className="my-list"
      />,
    );

    expect(container.querySelector('.my-list')).toBeInTheDocument();
  });
});
