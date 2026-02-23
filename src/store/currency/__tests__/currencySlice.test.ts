// @ts-nocheck
jest.mock('../../../services/currency/currency.api', () => ({
  currencyApi: {
    convert: jest.fn(),
  },
}));

import reducer, { fetchUsdRate, setTargetCurrency } from '../currencySlice';

describe('currencySlice', () => {
  test('setTargetCurrency maps CFA to XOF', () => {
    const state = reducer(undefined, setTargetCurrency('CFA'));
    expect(state.targetCurrency).toBe('XOF');
  });

  test('fulfilled sets rate and marks success', () => {
    const action = {
      type: fetchUsdRate.fulfilled.type,
      payload: { targetCurrency: 'GBP', rate: 0.75, lastFetchedAt: 123 },
    } as any;

    const state = reducer(undefined, action);
    expect(state.status).toBe('succeeded');
    expect(state.targetCurrency).toBe('GBP');
    expect(state.rate).toBe(0.75);
    expect(state.lastFetchedAt).toBe(123);
  });

  test('rejected preserves previous successful rate', () => {
    const previous = {
      baseCurrency: 'USD' as const,
      targetCurrency: 'GBP',
      rate: 0.8,
      status: 'succeeded' as const,
      error: null,
      lastFetchedAt: 100,
    };

    const action = {
      type: fetchUsdRate.rejected.type,
      payload: 'network failed',
      error: { message: 'network failed' },
    } as any;

    const state = reducer(previous, action);
    expect(state.status).toBe('failed');
    expect(state.rate).toBe(0.8);
    expect(state.error).toBe('network failed');
  });

});
