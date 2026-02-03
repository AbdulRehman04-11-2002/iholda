import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import type { ReelChatUserSummary } from '../types/ChatTypes';
import type { FeedPost } from '../types/FeedTypes';
const FIVE_MINUTES = 5 * 60 * 1000;

type UiState = {
  isRecordButtonVisible: boolean;
  selectedUserData: ReelChatUserSummary | null;
  otherUserProfileId: string | null;
  maintenanceModalVisible: boolean;
  newPost: FeedPost[];
};

const initialState: UiState = {
  isRecordButtonVisible: false,
  selectedUserData: null,
  otherUserProfileId: null,
  maintenanceModalVisible: false,
  newPost: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleRecordButtonVisibility: state => {
      state.isRecordButtonVisible = !state.isRecordButtonVisible;
    },
    setRecordButtonFalse: state => {
      state.isRecordButtonVisible = false;
    },
    setReelSelectedUserId: (state, action: PayloadAction<ReelChatUserSummary | null>) => {
      state.selectedUserData = action.payload;
    },
    setOtherUserProfileId: (state, action: PayloadAction<string | null>) => {
      state.otherUserProfileId = action.payload;
    },
    showMaintenanceModal: state => {
      state.maintenanceModalVisible = true;
    },
    hideMaintenanceModal: state => {
      state.maintenanceModalVisible = false;
    },
    saveNewPost: (state, action: PayloadAction<FeedPost>) => {
      state.newPost.unshift(action.payload);
    },
    removeOldPosts: state => {
      state.newPost = state.newPost.filter(
        post => (post.createdAt ? Date.now() - new Date(post.createdAt).getTime() < FIVE_MINUTES : false)
      );
    },
    updateBookmarkCount: (state, action: PayloadAction<string>) => {
      const postId = action.payload;
      const postIndex = state.newPost.findIndex(post => post._id === postId);
      console.log(postIndex, 'bookmark count');
      if (postIndex !== -1) {
        const post = state.newPost[postIndex];
        const delta = post.isBookmarked ? -1 : 1;
        post.bookmarkCount = (post.bookmarkCount ?? 0) + delta;
        post.isBookmarked = !post.isBookmarked;
      }
    },
    updateShareCount: (state, action: PayloadAction<string>) => {
      const postId = action.payload;
      const postIndex = state.newPost.findIndex(post => post._id === postId);
      if (postIndex !== -1) {
        state.newPost[postIndex].shareCount = (state.newPost[postIndex].shareCount ?? 0) + 1;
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
