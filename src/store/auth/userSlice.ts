import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import { User } from '../../types/AuthTypes';

export type UserState = {
  user?: User;
  username?: string;
  userImage?: string;
  accessToken: string;
  refreshToken: string;
  fcmToken: string;
  contactList: string[];
  email: string
};

const initialState: UserState = {
 
  accessToken: '',
  refreshToken: '',
  userImage: '',
  username: '',
  fcmToken: '',
  contactList: [],
  email: ''
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserInfo: (state, action: PayloadAction<User>) => {
      state = {
        ...state,
        user: action.payload,
      };
      return state;
    },

    setUserImageAndUsername: (
      state,
      action: PayloadAction<{ username: string; image: string }>
    ) => {
      state = {
        ...state,
        userImage: action.payload.image,
        username: action.payload.username,
      };

      return state;
    },

    setEmailData: (state, action: PayloadAction<string>) => {
      state = {
        ...state,
        email: action.payload
      }
      return state
    },


    setTokensAndQueryId: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken: string;
      }>
    ) => {
      state = {
        ...state,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      };

      return state;
    },
    setFcmToken: (state, action) => {
      console.log(action.payload, 'fcmToken redux');
      state.fcmToken = action.payload;
    },

    setContactList: (state, action: PayloadAction<string[]>) => {
      state.contactList = action.payload;
    },

    resetToken: state => {
      state = {
        ...state,
        accessToken: '',
        refreshToken: '',
      };

      return state;
    },
  },
});

export const {
  setUserInfo,
  setUserImageAndUsername,
  setTokensAndQueryId,
  setEmailData,
  setFcmToken,
  setContactList,
  resetToken,
} = userSlice.actions;

export default userSlice.reducer;
