import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

export type progressState = {
  thumbnail: string;
  isCompleted: boolean;
  progress: number;
  id: string;
  userId: string;
};

export const progressInitialState: progressState[] = [];

export const modalSlice = createSlice({
  name: 'chatProgress',
  initialState: progressInitialState,
  reducers: {
    addPost: (state, action: PayloadAction<progressState>) => {
      state.push(action.payload);
    },
    updateProgress: (state, action: PayloadAction<{ progress: number; id: any }>) => {
      const index = state.findIndex(e => e.id === action.payload.id);
      if (index < 0) return;
      state[index].progress = action.payload.progress;
    },
    completeProgress: (state, action: PayloadAction<{ id: any }>) => {
      console.log();
      const index = state.findIndex(e => e.id === action.payload.id);
      if (index < 0) return;

      state[index].isCompleted = true;
    },
    resetState: state => ({
      ...state,
      ...progressInitialState,
    }),
  },
});

export const { addPost, updateProgress, completeProgress } = modalSlice.actions;

export default modalSlice.reducer;
