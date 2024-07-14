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
    updateBookmarkCount: (state, action) => {
      const postId = action.payload;
      const postIndex = state.newPost.findIndex(post => post._id === postId);
      if (postIndex !== -1) {
        const post = state.newPost[postIndex];
        post.bookmarkCount += post.bookmarked ? -1 : 1;
        post.bookmarked = !post.bookmarked;
      }
    },
    updateShareCount: (state, action) => {
      const postId = action.payload;
      const postIndex = state.newPost.findIndex(post => post._id === postId);
      if (postIndex !== -1) {
        state.newPost[postIndex].shareCount += 1;
      }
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
  updateBookmarkCount,
  updateShareCount,
} = uiSlice.actions;

export default uiSlice.reducer;
