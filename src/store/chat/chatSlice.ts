import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { chatApi } from '../../services/chat/chat.api';

export const fetchChats = createAsyncThunk(
  'chat/fetchChats',
  async (currentPage: number, { rejectWithValue }) => {
    try {
      const response: any = await chatApi.getReelChats(currentPage as any);
      if (!response || !response.data) {
        return rejectWithValue('No data found');
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ userId, page }: { userId: string; page: number }, { rejectWithValue }) => {
    try {
      const response: any = await chatApi.getReelMessages({ userId, page });
      console.log(response, 'messsageResponse');
      if (!response || !response.data) {
        return rejectWithValue('No data found');
      }
      return response.data;
    } catch (error) {
      console.log(error, 'messageError');
      return rejectWithValue(error.message);
    }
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
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action) => {
      console.log('addmessage called');
      state.messages.data = [action.payload, ...state.messages.data];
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
    updateChatAndMoveToTop: (state, action) => {
      const updatedChat = action.payload[0];
      const chatIndex = state.chats.data.findIndex(chat => chat._id === updatedChat._id);
      if (chatIndex !== -1) {
        state.chats.data.splice(chatIndex, 1);
        state.chats.data.unshift(updatedChat);
      } else {
        state.chats.data.unshift(updatedChat);
      }
    },
    resetUnreadMessages: (state, action) => {
      const reelId = action.payload;
      const chatIndex = state.chats.data.findIndex(chat => chat._id === reelId);
      if (chatIndex !== -1) {
        state.chats.data[chatIndex].unreadMessages = 0;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMessages.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchChats.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.isLoading = false;
        const sortedChats = action.payload.data.sort((a, b) => {
          return new Date(b.chat.updatedAt) - new Date(a.chat.updatedAt);
        });
        state.chats.data = [...sortedChats];
        state.chats.totalPages = action.payload.pagination.totalPages;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages.data = [...state.messages.data, ...action.payload.data];
        state.messages.totalPages = action.payload.pagination.totalPages;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { addMessage, resetPagination, updateChatAndMoveToTop, resetUnreadMessages } =
  chatSlice.actions;

export default chatSlice.reducer;
