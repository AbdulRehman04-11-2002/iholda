import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from './useAppDispatch';
import { userSelector } from '../store/auth/userSelectors';
import { fetchUsdRate } from '../store/currency/currencySlice';
import { normalizeCurrencyCode } from '../utils/currency';

const REFRESH_INTERVAL_MS = 60 * 60 * 1000;

export const useCurrencyRateSync = () => {
  const dispatch = useAppDispatch();
  const authState = useSelector(userSelector);
  const token = authState?.accessToken;
  const userCurrency = normalizeCurrencyCode(authState?.user?.shopSettings?.currency || 'USD');

  useEffect(() => {
    if (!token) return;

    dispatch(
      fetchUsdRate({
        toCurrency: userCurrency,
        force: true,
      })
    );

    const intervalId = setInterval(() => {
      dispatch(
        fetchUsdRate({
          toCurrency: userCurrency,
          force: true,
        })
      );
    }, REFRESH_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [dispatch, token, userCurrency]);
};
