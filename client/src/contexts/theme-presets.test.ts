import { describe, expect, it } from 'vitest';
import { cizgiTheme, defaultTheme, themePresets } from './ThemeContext';

describe('theme presets', () => {
  it('keeps Klasik as the stored default', () => {
    expect(defaultTheme.preset).toBe('klasik');
    expect(themePresets.klasik).toBe(defaultTheme);
  });

  it('gives Çizgi its own palette and type', () => {
    expect(cizgiTheme.preset).toBe('cizgi');
    expect(cizgiTheme.primaryColor).not.toBe(defaultTheme.primaryColor);
    expect(cizgiTheme.typography.fontFamilyHeading).toBe('Inter');
    expect(defaultTheme.typography.fontFamilyHeading).toBe('Fraunces');
  });
});
