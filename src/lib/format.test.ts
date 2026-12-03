import { describe, it, expect } from 'vitest';
import { formatPrice, formatNumber, formatDateTime } from './format';

describe('format', () => {
  it('formats USD price in en and ar locales', () => {
    const en = formatPrice(2450, 'en');
    const ar = formatPrice(2450, 'ar');

    expect(en).toContain('2,450');
    expect(en).toMatch(/\$/);
    expect(ar).toMatch(/US\$|USD|\$/);
    expect(ar).toMatch(/٢[,٬.]?٤٥٠|2,450/);
  });

  it('formats numbers by locale', () => {
    expect(formatNumber(12345, 'en')).toBe('12,345');
    expect(formatNumber(12345, 'ar')).toMatch(/١٢[,٬.]?٣٤٥|12,345/);
  });

  it('formats date time by locale', () => {
    const date = new Date('2026-01-01T14:05:00Z');
    const en = formatDateTime(date, 'en');
    const ar = formatDateTime(date, 'ar');
    expect(en).toBeTruthy();
    expect(ar).toBeTruthy();
  });
});
