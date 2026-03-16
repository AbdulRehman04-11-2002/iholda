import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { chatApi } from '../../services/chat/chat.api';
import { getApiErrorMessage } from '../../services/client/error';
import type { ReelChatListData, ReelChatThread, ReelMessage, ReelMessagesData } from '../../types/ChatTypes';

export const fetchChats = createAsyncThunk<ReelChatListData, number, { rejectValue: string }>(
  'chat/fetchChats',
  async (currentPage: number, { rejectWithValue }) => {
    try {
      const response = await chatApi.getReelChats(currentPage);
      if (!response || !response.data) {
        return rejectWithValue('No data found');
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

export const fetchMessages = createAsyncThunk<
  ReelMessagesData,
  { userId: string; page: number },
  { rejectValue: string }
>(
  'chat/fetchMessages',
  async ({ userId, page }: { userId: string; page: number }, { rejectWithValue }) => {
    try {
      const response = await chatApi.getReelMessages({ userId, page });
      if (!response || !response.data) {
        return rejectWithValue('No data found');
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

type PagedListState<TItem> = {
  data: TItem[];
  currentPage: number;
  totalPages: number;
};

type ChatState = {
  chats: PagedListState<ReelChatThread>;
  messages: PagedListState<ReelMessage>;
  isLoading: boolean;
  error: string | null;
};

const initialState: ChatState = {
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
    addMessage: (state, action: PayloadAction<ReelMessage>) => {
      state.messages.data = [action.payload, ...state.messages.data];
    },
    resetPagination: (state, action: PayloadAction<'chats' | 'messages'>) => {
      if (action.payload === 'chats') {
        state.chats.currentPage = 1;
        state.chats.totalPages = 1;
      } else if (action.payload === 'messages') {
        state.messages.currentPage = 1;
        state.messages.totalPages = 1;
        state.messages.data = [];
      }
    },
    updateChatAndMoveToTop: (
      state,
      action: PayloadAction<ReelChatThread | ReelChatThread[]>
    ) => {
      const updatedChat = Array.isArray(action.payload) ? action.payload[0] : action.payload;
      if (!updatedChat?._id) return;
      const chatIndex = state.chats.data.findIndex(chat => chat._id === updatedChat._id);
      if (chatIndex !== -1) {
        state.chats.data.splice(chatIndex, 1);
        state.chats.data.unshift(updatedChat);
      } else {
        state.chats.data.unshift(updatedChat);
      }
    },
    resetUnreadMessages: (state, action: PayloadAction<string>) => {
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
        const mergedChats =
          action.meta.arg > 1
            ? [...state.chats.data, ...action.payload.data].filter(
                (chat, index, array) => array.findIndex(item => item._id === chat._id) === index
              )
            : action.payload.data.slice();
        const sortedChats = mergedChats.slice().sort((a, b) => {
          const bTime = b.lastMessageAt ?? b.chat?.updatedAt ?? b.chat?.createdAt ?? '';
          const aTime = a.lastMessageAt ?? a.chat?.updatedAt ?? a.chat?.createdAt ?? '';
          return new Date(bTime).valueOf() - new Date(aTime).valueOf();
        });
        state.chats.data = sortedChats;
        state.chats.currentPage = action.meta.arg;
        state.chats.totalPages = action.payload.pagination.totalPages;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages.data = [...state.messages.data, ...action.payload.data];
        state.messages.currentPage = action.meta.arg.page;
        state.messages.totalPages = action.payload.pagination.totalPages;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to fetch chats';
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to fetch messages';
      });
  },
});

export const { addMessage, resetPagination, updateChatAndMoveToTop, resetUnreadMessages } =
  chatSlice.actions;

export default chatSlice.reducer;
