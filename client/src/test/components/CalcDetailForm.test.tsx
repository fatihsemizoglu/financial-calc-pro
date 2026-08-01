import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CalcDetailForm } from '@/pages/calculation-detail/CalcDetailForm';
import type { Calculation } from '@shared/schema';

// Mock framer-motion to avoid canvas issues in jsdom
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...filterDomProps(props)}>{children}</div>,
  },
}));

// Mock CustomHtmlCalculator
vi.mock('@/components/CustomHtmlCalculator', () => ({
  CustomHtmlCalculator: ({ customHtml }: { customHtml: string }) => (
    <div data-testid="custom-html">{customHtml}</div>
  ),
}));

// Mock BulkInputDialog to avoid framer-motion AnimatePresence issues in jsdom
vi.mock('@/components/BulkInputDialog', () => ({
  BulkInputDialog: () => null,
}));

// Filter out non-DOM props from framer-motion
function filterDomProps(props: Record<string, any>) {
  const {
    initial,
    animate,
    exit,
    transition,
    whileHover,
    whileTap,
    whileFocus,
    whileDrag,
    whileInView,
    variants,
    layout,
    layoutId,
    ...domProps
  } = props;
  return domProps;
}

const mockCalculation = {
  id: '1',
  title: 'Kredi Hesaplama',
  slug: 'kredi-hesaplama',
  description: 'Test description',
  calculationType: 'standard',
  customHtml: null,
  category: 'kredi',
} as unknown as Calculation;

const mockFields = [
  { name: 'principal', label: 'Anapara', type: 'number', placeholder: '100000', required: true },
  { name: 'rate', label: 'Faiz Oranı', type: 'number', helpText: 'Yıllık faiz oranı (%)' },
  { name: 'term', label: 'Vade (Ay)', type: 'number' },
];

describe('CalcDetailForm', () => {
  let setFormData: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  let onCalculate: () => void;
  let onReset: () => void;
  let formData: Record<string, string>;

  beforeEach(() => {
    vi.clearAllMocks();
    setFormData = vi.fn() as any;
    onCalculate = vi.fn() as any;
    onReset = vi.fn() as any;
    formData = { principal: '', rate: '', term: '' };
  });

  it('should render all form fields', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    expect(screen.getByTestId('input-principal')).toBeTruthy();
    expect(screen.getByTestId('input-rate')).toBeTruthy();
    expect(screen.getByTestId('input-term')).toBeTruthy();
  });

  it('should render labels for all fields', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    expect(screen.getByText('Anapara')).toBeTruthy();
    expect(screen.getByText('Faiz Oranı')).toBeTruthy();
    expect(screen.getByText('Vade (Ay)')).toBeTruthy();
  });

  it('should render required indicator for required fields', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    // Required asterisk should appear (there's a * character in the DOM)
    const asterisks = screen.getAllByText('*');
    expect(asterisks.length).toBeGreaterThan(0);
  });

  it('should render the calculate button', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    const button = screen.getByTestId('button-calculate');
    expect(button).toBeTruthy();
    expect(button.textContent).toContain('Hesapla');
  });

  it('should call onCalculate when calculate button is clicked', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    fireEvent.click(screen.getByTestId('button-calculate'));
    expect(onCalculate).toHaveBeenCalledOnce();
  });

  it('should update formData when input changes', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    const principalInput = screen.getByTestId('input-principal');
    fireEvent.change(principalInput, { target: { value: '50000' } });

    expect(setFormData).toHaveBeenCalledWith({
      ...formData,
      principal: '50000',
    });
  });

  it('should render reset button when onReset is provided', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
        onReset={onReset}
      />,
    );

    const resetButton = screen.getByText('Yeniden Hesapla');
    expect(resetButton).toBeTruthy();
  });

  it('should call onReset when reset button is clicked', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
        onReset={onReset}
      />,
    );

    fireEvent.click(screen.getByText('Yeniden Hesapla'));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it('should not render reset button when onReset is not provided', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    expect(screen.queryByText('Yeniden Hesapla')).toBeNull();
  });

  it('should render CustomHtmlCalculator for custom_html type', () => {
    const customCalc = {
      ...mockCalculation,
      calculationType: 'custom_html',
      customHtml: '<div>Custom Calculator</div>',
    } as unknown as Calculation;

    render(
      <CalcDetailForm
        calculation={customCalc}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    expect(screen.getByTestId('custom-html')).toBeTruthy();
    // Standard form fields should NOT be rendered
    expect(screen.queryByTestId('input-principal')).toBeNull();
  });

  it('should display input placeholders', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    const principalInput = screen.getByTestId('input-principal');
    expect(principalInput.getAttribute('placeholder')).toBe('100000');
  });

  it('should show default placeholder when none specified', () => {
    render(
      <CalcDetailForm
        calculation={mockCalculation}
        fields={mockFields}
        formData={formData}
        setFormData={setFormData}
        categoryColor="from-blue-500 to-cyan-500"
        onCalculate={onCalculate}
      />,
    );

    const rateInput = screen.getByTestId('input-rate');
    expect(rateInput.getAttribute('placeholder')).toBe('Faiz Oranı girin');
  });
});
