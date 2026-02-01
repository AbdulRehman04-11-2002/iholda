import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define the type for a variant
interface Variant {
  _id: string;
  color: string;
  size: string;
  price: number;
  stock: number;
}

// Define the type for a product in the cart
export interface CartItem {
  _id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  selected: boolean;
  shopId?: string;
  size: string;
  color: string;
  variantId?: string;
  inStock?: boolean;
  isWishlist?: boolean; 
}

// Define the state type
interface CartState {
  items: CartItem[];
  totalAmount: number;
  totalQuantity: number;
  totalSelectedItems: number;
}

// Initial state
const initialState: CartState = {
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
  totalSelectedItems: 0
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{
      product: any;
      variant: Variant;
      quantity: number;
    }>) => {
      const { product, variant, quantity } = action.payload;
      
      // Create a unique identifier for the product + variant combination
      const itemId = `${product._id}-${variant._id}`;
      
      const existingItemIndex = state.items.findIndex(
        item => item._id === product._id && item.variantId === variant._id
      );
      
      if (existingItemIndex >= 0) {
        // If the item already exists in the cart, update its quantity
        state.items[existingItemIndex].quantity += quantity;
      } else {
        // Use variant image first (e.g. variant.image[0] or variant.image), then product.image, then fallback
        const variantWithImage = variant as Variant & { image?: string | string[] };
        const image =
          (Array.isArray(variantWithImage?.image) ? variantWithImage.image?.[0] : variantWithImage?.image) ??
          product?.image ??
          'https://picsum.photos/200';
        // If it's a new item, add it to the cart
        state.items.push({
          _id: product._id,
          name: product.name,
          image: typeof image === 'string' ? image : 'https://picsum.photos/200',
          price: variant.price,
          quantity: quantity,
          selected: true,
          shopId: product.shop,
          size: variant.size,
          color: variant.color,
          variantId: variant._id,
          inStock: true
        });
      }
      
      // Update totals
      updateTotals(state);
    },
    
    removeFromCart: (state, action: PayloadAction<{ productId: string, variantId: string }>) => {
      const { productId, variantId } = action.payload;
      state.items = state.items.filter(
        item => !(item._id === productId && item.variantId === variantId)
      );
      
      // Update totals
      updateTotals(state);
    },

    //remove all from cart
    removeAllFromCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
      state.totalSelectedItems = 0;
    },
    
    updateQuantity: (state, action: PayloadAction<{ 
      productId: string, 
      variantId: string, 
      quantity: number 
    }>) => {
      const { productId, variantId, quantity } = action.payload;
      const item = state.items.find(
        item => item._id === productId && item.variantId === variantId
      );
      
      if (item) {
        if (quantity <= 0) {
          // Remove item if quantity is 0 or negative
          state.items = state.items.filter(
            item => !(item._id === productId && item.variantId === variantId)
          );
        } else {
          item.quantity = quantity;
        }
      }
      
      // Update totals
      updateTotals(state);
    },
    
    toggleSelectItem: (state, action: PayloadAction<{ 
      productId: string, 
      variantId: string 
    }>) => {
      const { productId, variantId } = action.payload;
      const item = state.items.find(
        item => item._id === productId && item.variantId === variantId
      );
      
      if (item) {
        item.selected = !item.selected;
      }
      
      // Update totals
      updateTotals(state);
    },
    
    toggleSelectAll: (state, action: PayloadAction<boolean>) => {
      const selectAll = action.payload;
      state.items.forEach(item => {
        item.selected = selectAll;
      });
      
      // Update totals
      updateTotals(state);
    },
    
    
  }
});

// Helper function to update cart totals
function updateTotals(state: CartState) {
  state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
  state.totalAmount = state.items.reduce((total, item) => 
    total + (item.selected ? item.price * item.quantity : 0), 0
  );
  state.totalSelectedItems = state.items.filter(item => item.selected).length;
}

// Export actions and reducer
export const { 
  addToCart, 
  removeFromCart, 
  removeAllFromCart,
  updateQuantity, 
  toggleSelectItem, 
  toggleSelectAll,
} = cartSlice.actions;

export default cartSlice.reducer;
