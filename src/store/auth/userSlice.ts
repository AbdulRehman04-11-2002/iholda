import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import { User } from '../../types/AuthTypes';

export type UserState = {
  user?: User;
  phone: string;
  username?: string;
  userImage?: string;
  accessToken: string;
  refreshToken: string;
  countryCode: string;
  fcmToken: string;
  contactList: string[];
  phoneCode: string;
};

const initialState: UserState = {
  phone: '',
  accessToken: '',
  refreshToken: '',
  userImage: '',
  username: '',
  countryCode: '',
  fcmToken: '',
  contactList: [],
  phoneCode: '',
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

    setCountryCode: (
      state,
      action: PayloadAction<{ countryCode: string; phone: string; phoneCode: string }>
    ) => {
      state = {
        ...state,
        countryCode: action.payload.countryCode,
        phone: action.payload.phone,
        phoneCode: action.payload.phoneCode,
      };

      return state;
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
  setCountryCode,
  setFcmToken,
  setContactList,
  resetToken,
} = userSlice.actions;

export default userSlice.reducer;
