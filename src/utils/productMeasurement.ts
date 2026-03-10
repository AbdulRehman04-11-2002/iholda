const normalizeValue = (value?: string | number | null) => String(value ?? '').trim();

const isNumericLikeMeasurement = (value: string) => /^[\d.,/-]+$/.test(value);

export const formatMeasurementLabel = (
  size?: string | number | null,
  measurementTypeUnit?: string | null
) => {
  const normalizedSize = normalizeValue(size);
  if (!normalizedSize) return 'N/L';

  const normalizedUnit = normalizeValue(measurementTypeUnit);
  if (!normalizedUnit) return normalizedSize;

  const lowerSize = normalizedSize.toLowerCase();
  const lowerUnit = normalizedUnit.toLowerCase();

  if (lowerSize.includes(lowerUnit)) {
    return normalizedSize;
  }

  return isNumericLikeMeasurement(normalizedSize)
    ? `${normalizedSize}${normalizedUnit}`
    : `${normalizedSize} ${normalizedUnit}`;
};
