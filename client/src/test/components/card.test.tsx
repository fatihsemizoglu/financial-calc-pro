import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../../components/ui/card';

describe('Card component', () => {
  it('should render Card as a div', () => {
    const { container } = render(<Card>Content</Card>);
    const card = container.querySelector('div');
    expect(card).toBeInTheDocument();
  });

  it('should apply base card classes', () => {
    const { container } = render(<Card data-testid="card">Content</Card>);
    const card = container.querySelector('[data-testid="card"]');
    expect(card?.className).toContain('rounded-xl');
    expect(card?.className).toContain('border');
  });

  it('should accept custom className', () => {
    const { container } = render(<Card className="custom-class" data-testid="card" />);
    const card = container.querySelector('[data-testid="card"]');
    expect(card?.className).toContain('custom-class');
  });

  it('should render CardHeader with flex layout', () => {
    const { container } = render(<CardHeader data-testid="header" />);
    const header = container.querySelector('[data-testid="header"]');
    expect(header?.className).toContain('flex');
    expect(header?.className).toContain('flex-col');
  });

  it('should render CardTitle with text-lg class', () => {
    const { container } = render(<CardTitle>Title</CardTitle>);
    const title = container.querySelector('div');
    expect(title?.className).toContain('text-lg');
    expect(title?.className).toContain('font-semibold');
  });

  it('should render CardDescription with muted text', () => {
    const { container } = render(<CardDescription>Description</CardDescription>);
    const desc = container.querySelector('div');
    expect(desc?.className).toContain('text-muted-foreground');
  });

  it('should render CardContent with padding', () => {
    const { container } = render(<CardContent>Content</CardContent>);
    const content = container.querySelector('div');
    expect(content?.className).toContain('p-6');
  });

  it('should render CardFooter with flex layout', () => {
    const { container } = render(<CardFooter data-testid="footer" />);
    const footer = container.querySelector('[data-testid="footer"]');
    expect(footer?.className).toContain('flex');
    expect(footer?.className).toContain('items-center');
  });

  it('should render full card structure with all sub-components', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>My Title</CardTitle>
          <CardDescription>My description</CardDescription>
        </CardHeader>
        <CardContent>Body content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByText('My Title')).toBeInTheDocument();
    expect(screen.getByText('My description')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
