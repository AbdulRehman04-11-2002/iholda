const CFA_ALIAS = 'CFA';
const CFA_ISO = 'XOF';
const ROUND_UP_CURRENCY_CODES = new Set(['GHS', 'NGN', CFA_ALIAS, CFA_ISO]);

const isCfaCurrency = (code?: string | null): boolean => {
  const normalized = String(code || '').trim().toUpperCase();
  return normalized === CFA_ALIAS || normalized === CFA_ISO;
};

const formatPlainAmount = (amount: number, fractionDigits: number): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(amount);
  } catch {
    return amount.toFixed(fractionDigits);
  }
};

export const normalizeCurrencyCode = (code?: string | null): string => {
  const normalized = String(code || 'USD').trim().toUpperCase();
  if (!normalized) return 'USD';
  if (normalized === CFA_ALIAS) return CFA_ISO;
  return normalized;
};

const getSafeAmount = (amount?: number | null): number => {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return 0;
  }

  return amount;
};

export const getCurrencyFractionDigits = (currency?: string | null): number => {
  const normalizedCurrency = normalizeCurrencyCode(currency);

  try {
    return (
      new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: normalizedCurrency,
      }).resolvedOptions().maximumFractionDigits ?? (shouldRoundCurrencyAmount(normalizedCurrency) ? 0 : 2)
    );
  } catch {
    return shouldRoundCurrencyAmount(normalizedCurrency) ? 0 : 2;
  }
};

export const shouldRoundCurrencyAmount = (currency?: string | null): boolean => {
  const normalizedCurrency = normalizeCurrencyCode(currency);
  return ROUND_UP_CURRENCY_CODES.has(normalizedCurrency);
};

export const roundCurrencyAmount = (amount: number, currency?: string | null): number => {
  const safeAmount = getSafeAmount(amount);

  if (!shouldRoundCurrencyAmount(currency)) {
    return safeAmount;
  }

  if (safeAmount >= 0) {
    return Math.ceil(safeAmount);
  }

  return -Math.ceil(Math.abs(safeAmount));
};

export const toMinorCurrencyAmount = (amount: number, currency?: string | null): number => {
  const safeAmount = roundCurrencyAmount(amount, currency);
  const fractionDigits = getCurrencyFractionDigits(currency);
  return Math.round(safeAmount * 10 ** fractionDigits);
};

export const convertUsdAmount = (
  amountUsd: number,
  rate?: number | null,
  targetCurrency?: string | null
): number => {
  const safeAmount = getSafeAmount(amountUsd);

  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return roundCurrencyAmount(safeAmount, targetCurrency);
  }

  return roundCurrencyAmount(safeAmount * rate, targetCurrency);
};

export const formatCurrencyAmount = (amount: number, currency: string): string => {
  const safeAmount = roundCurrencyAmount(amount, currency);
  const rawCode = String(currency || 'USD').trim().toUpperCase();
  const fractionDigits = shouldRoundCurrencyAmount(currency) ? 0 : 2;

  if (isCfaCurrency(rawCode)) {
    return `${formatPlainAmount(safeAmount, fractionDigits)} ${CFA_ALIAS}`;
  }

  const code = normalizeCurrencyCode(currency);

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toFixed(fractionDigits)}`;
  }
};

export const shouldConvertFromUsd = (sourceCurrency?: string | null): boolean => {
  const normalized = normalizeCurrencyCode(sourceCurrency || 'USD');
  return normalized === 'USD';
};
