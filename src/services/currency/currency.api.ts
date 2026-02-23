import { api } from '../client/api';

export type CurrencyConvertRequest = {
  amount: number;
  from: string;
  to: string;
};

export type CurrencyConvertResponse = {
  code: number;
  status: boolean;
  msg: string;
  data: {
    amount: number;
    from: string;
    to: string;
    rate: number;
    convertedAmount: number;
  };
};

export const currencyApi = {
  convert: async (payload: CurrencyConvertRequest): Promise<CurrencyConvertResponse> => {
    const response = await api.post<CurrencyConvertResponse>('/cartpo/currency-convert', payload);
    return response.data;
  },
};
