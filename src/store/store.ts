import { configureStore } from '@reduxjs/toolkit';
import agentPlasticSlice from './agentPlastic/agentPlasticSlice';
import userSlice from './auth/userSlice';
import momentsSlice from './moments/momentsSlice';
import plasticSlice from './plastic/plasticSlice';
import userPlasticSlice from './plastic/userPlasticSlice';
import userReferenceSlice from './userReference/userReferenceSlice';
import notificationSlice from './notification/notificationSlice';
import userDataSlice from './userDataSlice';
import inviteeSlice from './settings/inviteeSlice';
import restaurantReviewSlice from './restaurant/restaurantSlice';
import modalSlice from './modal/modalSlice';
import uiSlice from './uiSlice';
import progressSlice from './postProgress/progressSlice';
import chatSlice from './chat/chatSlice';
import chatProgressSlice from './chat/chatProgressSlice';
import retaurantDatailSlice from './restaurant/retaurantDatailSlice';
import goLiveSlice from './golive';
import cartSlice from './shopping/shoppingslice';
import checkoutSlice from './shopping/checkoutslice';
export const store = configureStore({
  reducer: {
    user: userSlice,
    moments: momentsSlice,
    plastic: plasticSlice,
    agentPlastic: agentPlasticSlice,
    userPlastic: userPlasticSlice,
    userReference: userReferenceSlice,
    notification: notificationSlice,
    userData: userDataSlice,
    invitee: inviteeSlice,
    restaurantReview: restaurantReviewSlice,
    retaurantDatail: retaurantDatailSlice,
    modal: modalSlice,
    ui: uiSlice,
    progress: progressSlice,
    chat: chatSlice,
    chatProgress: chatProgressSlice,
    goLive: goLiveSlice,
    shoppingSlice: cartSlice,
    checkout: checkoutSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
