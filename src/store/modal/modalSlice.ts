import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

type modalState = {
  visible: boolean;
  buttonText: string;
  buttonText2?: string;
  text1: string;
  text2: string;
  buttonCallback: (() => void) | string;
  buttonCallback2?: (() => void) | string;
  closeModal: (() => void) | string;
};

export const modalInitialState: modalState = {
  visible: false,
  buttonText: '',
  buttonText2: '',
  text1: '',
  text2: '',
  buttonCallback: '',
  buttonCallback2: '',
  closeModal: '',
};

const modalSlice = createSlice({
  name: 'modal',
  initialState: modalInitialState,
  reducers: {
    showModal: (state, action: PayloadAction<modalState>) => {
      const {
        visible,
        buttonText,
        buttonText2,
        text1,
        text2,
        buttonCallback,
        buttonCallback2,
        closeModal,
      } = action.payload;
      state.visible = visible;
      state.buttonText = buttonText;
      state.buttonText2 = buttonText2;
      state.text1 = text1;
      state.text2 = text2;
      state.buttonCallback = buttonCallback;
      state.buttonCallback2 = buttonCallback2;
      state.closeModal = closeModal;
    },

  },
});

export const { showModal } = modalSlice.actions;

export default modalSlice.reducer;
