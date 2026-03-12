import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  selectCurrencyFallbackToUsd,
  selectShopCurrencyTarget,
  selectUsdToTargetRate,
} from '../store/currency/currencySelectors';
import {
  convertUsdAmount,
  formatCurrencyAmount,
  normalizeCurrencyCode,
  shouldConvertFromUsd,
} from '../utils/currency';

export const useCurrencyDisplay = () => {
  const targetCurrency = useSelector(selectShopCurrencyTarget);
  const rate = useSelector(selectUsdToTargetRate);
  const fallbackToUsd = useSelector(selectCurrencyFallbackToUsd);

  const convertAmount = useMemo(
    () =>
      (amount: number, sourceCurrency: string = 'USD') => {
        const normalizedSource = normalizeCurrencyCode(sourceCurrency);
        if (!shouldConvertFromUsd(normalizedSource)) {
          return amount;
        }
        if (fallbackToUsd) {
          return amount;
        }
        return convertUsdAmount(amount, rate, targetCurrency);
      },
    [fallbackToUsd, rate, targetCurrency]
  );

  const getDisplayCurrency = useMemo(
    () =>
      (sourceCurrency: string = 'USD') => {
        const normalizedSource = normalizeCurrencyCode(sourceCurrency);
        if (!shouldConvertFromUsd(normalizedSource)) {
          return normalizedSource;
        }
        if (fallbackToUsd) {
          return 'USD';
        }
        return targetCurrency || 'USD';
      },
    [fallbackToUsd, targetCurrency]
  );

  const formatAmount = useMemo(
    () =>
      (amount: number, sourceCurrency: string = 'USD') => {
        const displayCurrency = getDisplayCurrency(sourceCurrency);
        const converted = convertAmount(amount, sourceCurrency);
        return formatCurrencyAmount(converted, displayCurrency);
      },
    [convertAmount, getDisplayCurrency]
  );

  return {
    targetCurrency,
    rate,
    fallbackToUsd,
    convertAmount,
    getDisplayCurrency,
    formatAmount,
  };
};
