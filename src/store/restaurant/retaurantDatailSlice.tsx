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

const retaurantDatailSlice = createSlice({
  name: 'retaurantDatail',
  initialState,
  reducers: {
    setRestaurantCardItems: (state, action) => {
      const item = action.payload;
      const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
      state.cardItems.push(item);
      if (state.itemQuantities[item._id]) {
        state.itemQuantities[item._id]++;
      } else {
        state.itemQuantities[item._id] = 1;
      }
      state.totalCardItemPrice += price;
    },
    removeRestaurantCardItems: (state, action) => {
      const itemId = action.payload;
      const item: any = state.cardItems.find((i: any) => i._id === itemId);
      if (item) {
        const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
        state.cardItems = state.cardItems.filter((i: any) => i._id !== itemId);
        if (state.itemQuantities[itemId]) {
          state.totalCardItemPrice -= state.itemQuantities[itemId] * price;
          delete state.itemQuantities[itemId];
        }
      }
    },
    adjustItemQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item: any = state.cardItems.find((i: any) => i._id === id);
      if (item) {
        const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
        const currentQuantity = state.itemQuantities[id] || 0;
        state.totalCardItemPrice += (quantity - currentQuantity) * price;
        state.itemQuantities[id] = quantity;
      }
    },
  },
});

export const { setRestaurantCardItems, removeRestaurantCardItems, adjustItemQuantity } =
  retaurantDatailSlice.actions;

export default retaurantDatailSlice.reducer;
