import { createSlice } from '@reduxjs/toolkit';

interface InitialState {
  cardItems: string[];
  totalCardItemPrice: number;
  itemQuantities: { [key: string]: number };
}

const initialState: InitialState = {
  cardItems: [],
  totalCardItemPrice: 0,
  itemQuantities: {},
};

export const retaurantDatailSlice = createSlice({
  name: 'retaurantDatail',
  initialState,
  reducers: {
    setRestaurantCardItems: (state, action) => {
      const item = action.payload;
      state.cardItems.push(item);
      if (state.itemQuantities[item._id]) {
        state.itemQuantities[item._id]++;
      } else {
        state.itemQuantities[item._id] = 1;
      }
      state.totalCardItemPrice += item.price;
    },
    removeRestaurantCardItems: (state, action) => {
      const itemId = action.payload;
      const item: any = state.cardItems.find((item: any) => item._id === itemId);
      if (item) {
        state.cardItems = state.cardItems.filter((item: any) => item._id !== itemId);
        if (state.itemQuantities[itemId]) {
          state.totalCardItemPrice -= state.itemQuantities[itemId] * item.price;
          delete state.itemQuantities[itemId];
        }
      }
    },
    adjustItemQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item: any = state.cardItems.find((item: any) => item._id === id);
      if (item) {
        const currentQuantity = state.itemQuantities[id] || 0;
        state.totalCardItemPrice += (quantity - currentQuantity) * item.price;
        state.itemQuantities[id] = quantity;
      }
    },
  },
});

export const { setRestaurantCardItems, removeRestaurantCardItems, adjustItemQuantity } =
  retaurantDatailSlice.actions;
export const retaurantDatailSlector = (state: any) => state.restaurantReview;

export default retaurantDatailSlice.reducer;
