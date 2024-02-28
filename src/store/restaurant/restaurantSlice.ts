import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedPost: null,
  selectedRestaurant: null,
  rating: null,
};

export const restaurantReviewSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    setSelectedPost: (state, action) => {
      state.selectedPost = action.payload.video;
      state.rating = action.payload.rating;
    },
    setSelectedRestaurant: (state, action) => {
      state.selectedRestaurant = action.payload;
    },
    resetPost: () => initialState,
  },
});

export const { setSelectedPost, setSelectedRestaurant, resetPost } = restaurantReviewSlice.actions;
export const restaurantReviewSelector = (state: any) => state.restaurantReview;

export default restaurantReviewSlice.reducer;
