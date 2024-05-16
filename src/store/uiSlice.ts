import { createSlice } from '@reduxjs/toolkit';

export const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    isRecordButtonVisible: false,
    selectedUserData: null,
    otherUserProfileId: null,
  },
  reducers: {
    toggleRecordButtonVisibility: state => {
      state.isRecordButtonVisible = !state.isRecordButtonVisible;
    },
    setRecordButtonFalse: state => {
      state.isRecordButtonVisible = false;
    },
    setReelSelectedUserId: (state, action) => {
      state.selectedUserData = action.payload;
    },
    setOtherUserProfileId: (state, action) => {
      state.otherUserProfileId = action.payload;
    },
  },
});

export const {
  toggleRecordButtonVisibility,
  setRecordButtonFalse,
  setReelSelectedUserId,
  setOtherUserProfileId,
} = uiSlice.actions;

export default uiSlice.reducer;
