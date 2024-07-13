import { createSlice } from '@reduxjs/toolkit';
const FIVE_MINUTES = 5 * 60 * 1000;
const uiSlice = createSlice({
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
    removeOldPosts: state => {
      state.newPost = state.newPost.filter(
        post => Date.now() - new Date(post.createdAt).getTime() < FIVE_MINUTES
      );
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
  removeOldPosts,
} = uiSlice.actions;

export default uiSlice.reducer;
