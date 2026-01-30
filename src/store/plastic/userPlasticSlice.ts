import {createSlice} from '@reduxjs/toolkit';
import {createSelector} from 'reselect';

const initialState = {
  data: null,
  error: null,
  qrCode: null,
};

const userPlasticSlice = createSlice({
  name: 'userPlastic',
  initialState,
  reducers: {
    setPlasticSupplyData: (state, action) => {
      state.data = action.payload;
      state.error = null;
    },
    setQrCode: (state, action) => {
      state.qrCode = action.payload;
    },
  },
});

export const {setPlasticSupplyData, setQrCode} =
  userPlasticSlice.actions;

export default userPlasticSlice.reducer;
