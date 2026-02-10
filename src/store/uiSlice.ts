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
    setRecordButtonVisible: (state, action: PayloadAction<boolean>) => {
      state.isRecordButtonVisible = action.payload;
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
  },
});

export const {
  toggleRecordButtonVisibility,
  setRecordButtonVisible,
  setRecordButtonFalse,
  setReelSelectedUserId,
  setOtherUserProfileId,
  showMaintenanceModal,
  hideMaintenanceModal,
  saveNewPost,
} = uiSlice.actions;

export default uiSlice.reducer;
