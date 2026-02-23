import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getApiErrorMessage } from '../../services/client/error';
import { currencyApi } from '../../services/currency/currency.api';
import { normalizeCurrencyCode } from '../../utils/currency';
import type { RootState } from '../store';

type CurrencyStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type CurrencyState = {
  baseCurrency: 'USD';
  targetCurrency: string;
  rate: number | null;
  status: CurrencyStatus;
  error: string | null;
  lastFetchedAt: number | null;
};

const initialState: CurrencyState = {
  baseCurrency: 'USD',
  targetCurrency: 'USD',
  rate: 1,
  status: 'idle',
  error: null,
  lastFetchedAt: null,
};

export const fetchUsdRate = createAsyncThunk<
  { targetCurrency: string; rate: number; lastFetchedAt: number },
  { toCurrency: string; force?: boolean },
  { state: RootState; rejectValue: string }
>(
  'currency/fetchUsdRate',
  async ({ toCurrency }, { rejectWithValue }) => {
    const targetCurrency = normalizeCurrencyCode(toCurrency);

    if (targetCurrency === 'USD') {
      return {
        targetCurrency,
        rate: 1,
        lastFetchedAt: Date.now(),
      };
    }

    try {
      const response = await currencyApi.convert({
        amount: 1,
        from: 'USD',
        to: targetCurrency,
      });

      const rate = response?.data?.rate;
      if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
        return rejectWithValue('Invalid currency conversion rate received');
      }

      return {
        targetCurrency,
        rate,
        lastFetchedAt: Date.now(),
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
  {
    condition: ({ toCurrency, force = false }, { getState }) => {
      const targetCurrency = normalizeCurrencyCode(toCurrency);
      const state = getState().currency;

      if (force) return true;

      if (state.status === 'loading' && state.targetCurrency === targetCurrency) {
        return false;
      }

      if (
        state.targetCurrency === targetCurrency &&
        typeof state.rate === 'number' &&
        Number.isFinite(state.rate)
      ) {
        return false;
      }

      return true;
    },
  }
);

const currencySlice = createSlice({
  name: 'currency',
  initialState,
  reducers: {
    setTargetCurrency: (state, action: PayloadAction<string>) => {
      state.targetCurrency = normalizeCurrencyCode(action.payload);
      state.error = null;
      if (state.targetCurrency === 'USD') {
        state.rate = 1;
      }
    },
    resetCurrencyState: state => {
      state.baseCurrency = 'USD';
      state.targetCurrency = 'USD';
      state.rate = 1;
      state.status = 'idle';
      state.error = null;
      state.lastFetchedAt = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUsdRate.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.targetCurrency = normalizeCurrencyCode(action.meta.arg.toCurrency);
      })
      .addCase(fetchUsdRate.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.targetCurrency = action.payload.targetCurrency;
        state.rate = action.payload.rate;
        state.lastFetchedAt = action.payload.lastFetchedAt;
        state.error = null;
      })
      .addCase(fetchUsdRate.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Failed to fetch currency rate';
      });
  },
});

export const { setTargetCurrency, resetCurrencyState } = currencySlice.actions;
export default currencySlice.reducer;
