import axios from 'axios';

export const UNEXPECTED_ERROR_MESSAGE = 'Unexpected error occured';

const asNonEmptyString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

export const getApiErrorMessage = (error: unknown, fallback = UNEXPECTED_ERROR_MESSAGE) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;

    // Primary backend error shape:
    // { code: number, msg: string, status: false, data: "Human readable message" }
    const nestedDataString = asNonEmptyString(data?.data);
    if (nestedDataString) return nestedDataString;

    // Fallbacks for older/other shapes.
    const rawString = asNonEmptyString(data);
    if (rawString) return rawString;

    const nestedMessage =
      asNonEmptyString(data?.data?.message) ??
      asNonEmptyString(data?.data?.msg) ??
      asNonEmptyString(data?.message) ??
      asNonEmptyString(data?.msg);
    if (nestedMessage) return nestedMessage;

    const axiosMessage = asNonEmptyString(error.message);
    if (axiosMessage) return axiosMessage;
    return fallback;
  }

  const message = (error as any)?.message;
  const messageString = asNonEmptyString(message);
  if (messageString) {
    try {
      const parsed = JSON.parse(messageString);
      const parsedData = asNonEmptyString(parsed?.data);
      if (parsedData) return parsedData;
      return (
        asNonEmptyString(parsed?.message) ??
        asNonEmptyString(parsed?.data?.message) ??
        asNonEmptyString(parsed?.data?.msg) ??
        messageString
      );
    } catch {
      return messageString;
    }
  }

  return fallback;
};
