import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import { User } from '../../types/AuthTypes';

type UserState = {
  user?: User;
  username?: string;
  userImage?: string;
  accessToken: string;
  refreshToken: string;
  fcmToken: string;
  email: string;
};

const initialState: UserState = {
  accessToken: '',
  refreshToken: '',
  userImage: '',
  username: '',
  fcmToken: '',
  email: '',
};

const userSlice = createSlice({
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
        email: action.payload,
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
    patchUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },

    setFcmToken: (state, action: PayloadAction<string>) => {
      console.log(action.payload, 'fcmToken redux');
      state.fcmToken = action.payload;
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
  patchUser,
  setFcmToken,
  resetToken,
} = userSlice.actions;

export default userSlice.reducer;
