import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

export type progressState = {
  thumbnail: string;
  isCompleted: boolean;
  progress: number;
  id: string;
  userId: string;
};

const progressInitialState: progressState[] = [];

const normalizeProgress = (progress: number): number => {
  if (!Number.isFinite(progress)) return 0;
  return Math.max(0, Math.min(100, Math.round(progress)));
};

const modalSlice = createSlice({
  name: 'chatProgress',
  initialState: progressInitialState,
  reducers: {
    addPost: (state, action: PayloadAction<progressState>) => {
      return [action.payload];
    },
    updateProgress: (state, action: PayloadAction<{ progress: number; id: any }>) => {
      const index = state.findIndex(e => e.id === action.payload.id);
      if (index < 0) return;
      const nextProgress = normalizeProgress(action.payload.progress);
      state[index].progress = Math.max(state[index].progress, nextProgress);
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
