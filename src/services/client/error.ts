import axios from 'axios';

export const UNEXPECTED_ERROR_MESSAGE = 'Unexpected error occured';

export const REVIEW_MERCHANT_ERROR_MESSAGE =
  'This restaurant is not set up for reviews yet. Please try again later.';

export type ApiErrorPayload = {
  code?: number;
  status?: boolean;
  msg?: string;
  message?: string;
  statusCode?: number;
  data?: unknown;
};

type ApiError = Error & {
  code?: number;
  statusCode?: number;
  data?: unknown;
  payload?: ApiErrorPayload | null;
};

const getErrorResponseData = (error: unknown): ApiErrorPayload | null => {
  if (axios.isAxiosError(error)) return (error.response?.data as ApiErrorPayload) ?? null;

  const payload = (error as { payload?: ApiErrorPayload | null })?.payload;
  if (payload) return payload;

  const message = (error as { message?: unknown })?.message;
  if (typeof message === 'string') {
    try {
      const parsed = JSON.parse(message);
      if (parsed && typeof parsed === 'object') return parsed as ApiErrorPayload;
    } catch {
      // Keep the raw message path below.
    }
  }

  return null;
};

export const isMerchantIdError = (error: unknown): boolean => {
  const data = getErrorResponseData(error);
  if (!data) return false;
  const status500 = data.statusCode === 500;
  const msg = (data.message ?? '').toLowerCase();
  return status500 && (msg.includes('merchantid') || msg.includes('merchant id'));
};

export const getReviewErrorMessage = (error: unknown, fallback = UNEXPECTED_ERROR_MESSAGE): string =>
  isMerchantIdError(error) ? REVIEW_MERCHANT_ERROR_MESSAGE : getApiErrorMessage(error, fallback);

const asNonEmptyString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

export const getApiErrorPayload = (error: unknown): ApiErrorPayload | null => getErrorResponseData(error);

export const getApiErrorData = <T = unknown>(error: unknown): T | undefined => {
  const payload = getApiErrorPayload(error);
  if (!payload || payload.data == null) return;
  return payload.data as T;
};

export const toApiError = (error: unknown, fallback = UNEXPECTED_ERROR_MESSAGE): ApiError => {
  const payload = getApiErrorPayload(error);
  const wrapped = new Error(getApiErrorMessage(error, fallback)) as ApiError;
  wrapped.payload = payload;
  wrapped.data = payload?.data;
  wrapped.code = payload?.code;
  wrapped.statusCode = payload?.statusCode;
  return wrapped;
};

export const getApiErrorMessage = (error: unknown, fallback = UNEXPECTED_ERROR_MESSAGE) => {
  const payload = getApiErrorPayload(error);
  if (payload) {
    const data = payload as ApiErrorPayload;

    // Primary backend error shape:
    // { code: number, msg: string, status: false, data: "Human readable message" }
    const nestedDataString = asNonEmptyString(data?.data);
    if (nestedDataString) return nestedDataString;

    // Fallbacks for older/other shapes.
    const rawString = asNonEmptyString(data);
    if (rawString) return rawString;

    const nestedDataObject =
      data?.data && typeof data.data === 'object' ? (data.data as { message?: unknown; msg?: unknown }) : null;

    const nestedMessage =
      asNonEmptyString(nestedDataObject?.message) ??
      asNonEmptyString(nestedDataObject?.msg) ??
      asNonEmptyString(data?.message) ??
      asNonEmptyString(data?.msg);
    if (nestedMessage) return nestedMessage;

    const axiosMessage = asNonEmptyString((error as { message?: string })?.message);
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
