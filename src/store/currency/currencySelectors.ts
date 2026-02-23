import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectCurrencyState = (state: RootState) => state.currency;

export const selectShopCurrencyTarget = createSelector(
  selectCurrencyState,
  currency => currency.targetCurrency
);

export const selectUsdToTargetRate = createSelector(selectCurrencyState, currency => currency.rate);

export const selectCurrencyReady = createSelector(selectCurrencyState, currency => {
  if (currency.targetCurrency === 'USD') return true;
  return typeof currency.rate === 'number' && Number.isFinite(currency.rate) && currency.rate > 0;
});

export const selectCurrencyFallbackToUsd = createSelector(selectCurrencyState, currency => {
  if (currency.targetCurrency === 'USD') return false;
  return !(typeof currency.rate === 'number' && Number.isFinite(currency.rate) && currency.rate > 0);
});
