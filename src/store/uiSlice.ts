import { createSlice } from '@reduxjs/toolkit';

export const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    isRecordButtonVisible: false,
    selectedUserData: null,
    otherUserProfileId: null,
    maintenanceModalVisible: false,
    newPost: [],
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
    showMaintenanceModal: state => {
      state.maintenanceModalVisible = true;
    },
    hideMaintenanceModal: state => {
      state.maintenanceModalVisible = false;
    },
    saveNewPost: (state, action) => {
      state.newPost.push(action.payload);
    },
  },
});

export const {
  toggleRecordButtonVisibility,
  setRecordButtonFalse,
  setReelSelectedUserId,
  setOtherUserProfileId,
  showMaintenanceModal,
  hideMaintenanceModal,
  saveNewPost,
} = uiSlice.actions;

export default uiSlice.reducer;
