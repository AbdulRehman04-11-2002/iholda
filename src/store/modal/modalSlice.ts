import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

export type modalState = {
  visible: boolean;
  buttonText: string;
  text1: string;
  text2: string;
  buttonCallback: (() => void) | string;
  closeModal: (() => void) | string;
};

export const modalInitialState: modalState = {
  visible: false,
  buttonText: '',
  text1: '',
  text2: '',
  buttonCallback: '',
  closeModal: '',
};

export const modalSlice = createSlice({
  name: 'modal',
  initialState: modalInitialState,
  reducers: {
    showModal: (state, action: PayloadAction<modalState>) => {
      const { visible, buttonText, text1, text2, buttonCallback, closeModal } = action.payload;
      state.visible = visible;
      state.buttonText = buttonText;
      state.text1 = text1;
      state.text2 = text2;
      state.buttonCallback = buttonCallback;
      state.closeModal = closeModal;
    },

    resetState: state => ({
      ...state,
      ...modalInitialState,
    }),
  },
});

export const { showModal, resetState } = modalSlice.actions;

export default modalSlice.reducer;