import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Api from '../../services/Api';

export const fetchChats = createAsyncThunk('chat/fetchChats', async (currentPage, { getState }) => {
  const response = await Api.getReelChats(currentPage);
  return response.data;
});

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ userId, page }, { getState }) => {
    const response = await Api.getReelMessages({ userId, page });
    return response.data;
  }
);

const initialState = {
  chats: {
    data: [],
    currentPage: 1,
    totalPages: 0,
  },
  messages: {
    data: [],
    currentPage: 1,
    totalPages: 0,
  },
  isLoading: false,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state: any, action) => {
      state.messages.data = [...state.messages.data, action.payload];
    },
    resetPagination: (state, action) => {
      if (action.payload === 'chats') {
        state.chats.currentPage = 1;
        state.chats.totalPages = 1;
      } else if (action.payload === 'messages') {
        state.messages.currentPage = 1;
        state.messages.totalPages = 1;
        state.messages.data = [];
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchChats.fulfilled, (state: any, action) => {
        state.chats.data = [...state.chats.data, ...action.payload.data];
        state.chats.totalPages = action.payload.pagination.totalPages;
        state.chats.currentPage += 1;
      })
      .addCase(fetchMessages.fulfilled, (state: any, action) => {
        state.messages.data = [...state.messages.data, ...action.payload.data];
        state.messages.totalPages = action.payload.pagination.totalPages;
        state.messages.currentPage += 1;
      });
  },
});

export const { addMessage, resetPagination } = chatSlice.actions;

export default chatSlice.reducer;
