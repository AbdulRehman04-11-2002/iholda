import React, { useMemo } from 'react';
import { Text, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import { useCurrencyDisplay } from '../../hooks/useCurrencyDisplay';
import { formatCurrencyAmount } from '../../utils/currency';

type MoneyTextProps = {
  amount?: number | null;
  sourceCurrency?: string;
  currency?: string;
  formattedValue?: string;
  numberOfLines?: number;
  minimumFontScale?: number;
  className?: string;
  style?: StyleProp<TextStyle>;
  emphasis?: 'default' | 'muted' | 'strong' | 'danger' | 'success';
};

const EMPHASIS_STYLES: Record<NonNullable<MoneyTextProps['emphasis']>, TextStyle> = {
  default: {},
  muted: { color: '#6B7280' },
  strong: { fontWeight: '700' },
  danger: { color: '#EF4444' },
  success: { color: '#16A34A' },
};

export const MoneyText = ({
  amount,
  sourceCurrency,
  currency,
  formattedValue,
  numberOfLines = 1,
  minimumFontScale,
  className,
  style,
  emphasis = 'default',
}: MoneyTextProps) => {
  const { width } = useWindowDimensions();
  const { formatAmount } = useCurrencyDisplay();

  const resolvedValue = useMemo(() => {
    if (typeof formattedValue === 'string' && formattedValue.trim().length > 0) {
      return formattedValue;
    }

    const safeAmount = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;

    if (currency) {
      return formatCurrencyAmount(safeAmount, currency);
    }

    return formatAmount(safeAmount, sourceCurrency || 'USD');
  }, [amount, currency, formatAmount, formattedValue, sourceCurrency]);

  const resolvedMinimumScale = minimumFontScale ?? (width < 380 ? 0.72 : 0.82);

  return (
    <Text
      className={className}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit
      minimumFontScale={resolvedMinimumScale}
      ellipsizeMode="tail"
      style={[{ flexShrink: 1 }, EMPHASIS_STYLES[emphasis], style]}
    >
      {resolvedValue}
    </Text>
  );
};

export default MoneyText;
