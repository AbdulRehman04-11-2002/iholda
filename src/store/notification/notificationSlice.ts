import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    data: [],
    selectedNotification: null,
  },
  reducers: {
    selectNotification: (state, action) => {
      state.selectedNotification = action.payload;
    },
  },
});

export const { selectNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
