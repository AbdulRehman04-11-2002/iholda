import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  channelName: null,
  streamToken: null,
  streamId: null,
  streamCreatedBy: null,
  streamRole: null,
  streamType: null,
  isDeepLink: null,
  sendRequestList: [],
  userList: [],
};

const goLiveSlice = createSlice({
  name: 'goLive',
  initialState,
  reducers: {
    setChannelName: (state, action) => {
      console.log('🚀 ~ action channel:', action.payload);
      state.channelName = action.payload;
    },

    setStreamId: (state, action) => {
      state.streamId = action.payload;
    },

    setStreamToken: (state, action) => {
      console.log('🚀 ~ action strem:', action.payload);
      state.streamToken = action.payload;
    },
    setStreamCreatedBy: (state, action) => {
      console.log('🚀 ~ action strem:', action.payload);
      state.streamCreatedBy = action.payload;
    },
    setStreamRole: (state, action) => {
      console.log('🚀 ~ action strem live:', action.payload);
      state.streamRole = action.payload;
    },
    setStreamType: (state, action) => {
      state.streamType = action.payload;
    },
    setIsDeepLink: (state, action) => {
      console.log('🚀 ~ action strem:', action.payload);
      state.isDeepLink = action.payload;
    },
    setSendRequestList: (state: any, action: any) => {
      console.log('🚀 ~ action: setSendRequestList', action.payload);
      state.sendRequestList.push(action.payload);
    },
    setClearSendRequestList: (state: any, action: any) => {
      console.log('🚀 ~ action: setClearSendRequestList', action.payload);
      state.sendRequestList = action.payload;
    },
    setUserList: (state: any, action: any) => {
      console.log('🚀 ~ action: setClearSendRequestList', action.payload);
      state.userList = action.payload;
    },
  },
});

export const {
  setChannelName,
  setStreamToken,
  setSendRequestList,
  setClearSendRequestList,
  setUserList,
  setStreamRole,
  setStreamType,
  setStreamCreatedBy,
  setStreamId,
  setIsDeepLink,
} = goLiveSlice.actions;

export default goLiveSlice.reducer;
