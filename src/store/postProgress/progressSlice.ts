import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import { isMultipleOfTen, mapProgress } from '../../utils/helpers';

export type progressState = {
  thumbnail: string;
  isCompleted: boolean;
  progress: number;
  id: string;
  mainProgress?: number;
};

export const progressInitialState: progressState[] = [];

export const modalSlice = createSlice({
  name: 'progress',
  initialState: progressInitialState,
  reducers: {
    addPost: (state, action: PayloadAction<progressState>) => {
      state.push({ ...action.payload, mainProgress: 0 });
    },
    updateProgress: (state, action: PayloadAction<{ progress: number; id: any }>) => {
      const index = state.findIndex(e => e.id === action.payload.id);
      if (index < 0) return;

      state[index].progress = action.payload.progress;
    },
    updateProgressByScale: (
      state,
      action: PayloadAction<{ progress: number; id: any; length: number }>
    ) => {
      const index = state.findIndex(e => e.id === action.payload.id);
      if (index < 0) return;

      const progress = action.payload.progress;
      const currentProgressLastPercentage = state[index]?.mainProgress ?? 0;
      const maxProgress = action.payload.length * 100;

      const progressPercentage = mapProgress(
        progress + currentProgressLastPercentage,
        maxProgress
      );
      state[index].progress = progressPercentage;

      let mainProgress = (isMultipleOfTen(progress) ? progress : 0) + currentProgressLastPercentage;

      if (mainProgress === maxProgress) mainProgress = mainProgress - 100;
      state[index].mainProgress = mainProgress;
    },
    completeProgress: (state, action: PayloadAction<{ id: any }>) => {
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

export const { addPost, updateProgress, completeProgress, updateProgressByScale } =
  modalSlice.actions;

export default modalSlice.reducer;
