
import {createSelector} from '@reduxjs/toolkit';
import {RootState} from '../../store/store';

type CartRootState = Pick<RootState, 'shoppingSlice'>;

export const cartSelector = (state: CartRootState) => state.shoppingSlice;