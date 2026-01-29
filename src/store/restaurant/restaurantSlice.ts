import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedPost: null,
  selectedRestaurant: null,
  rating: null,
};

const restaurantReviewSlice = createSlice({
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
  },
});

export const { setSelectedPost, setSelectedRestaurant } = restaurantReviewSlice.actions;
export const restaurantReviewSelector = (state: any) => state.restaurantReview;

export default restaurantReviewSlice.reducer;
