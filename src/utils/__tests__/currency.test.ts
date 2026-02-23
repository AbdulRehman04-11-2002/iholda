// @ts-nocheck
import {
  convertUsdAmount,
  formatCurrencyAmount,
  normalizeCurrencyCode,
  shouldConvertFromUsd,
} from '../currency';

describe('currency utils', () => {
  test('normalizeCurrencyCode maps CFA to XOF and normalizes case', () => {
    expect(normalizeCurrencyCode('cfa')).toBe('XOF');
    expect(normalizeCurrencyCode('usd')).toBe('USD');
    expect(normalizeCurrencyCode(' GBP ')).toBe('GBP');
  });

  test('convertUsdAmount converts using rate and falls back safely', () => {
    expect(convertUsdAmount(100, 0.5)).toBe(50);
    expect(convertUsdAmount(100, null)).toBe(100);
    expect(convertUsdAmount(100, 0)).toBe(100);
    expect(convertUsdAmount(Number.NaN, 0.5)).toBe(0);
  });

  test('formatCurrencyAmount keeps 2 decimals', () => {
    const formatted = formatCurrencyAmount(12.3, 'USD');
    expect(formatted).toContain('12.30');
  });

  test('shouldConvertFromUsd only converts USD base amounts', () => {
    expect(shouldConvertFromUsd('USD')).toBe(true);
    expect(shouldConvertFromUsd('XOF')).toBe(false);
  });
});
