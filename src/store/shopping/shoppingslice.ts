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
  stock?: number;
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
      const normalizedStock = normalizeStock(variant?.stock);
      
      const existingItemIndex = state.items.findIndex(
        item => item._id === product._id && item.variantId === variant._id
      );
      
      if (existingItemIndex >= 0) {
        // If the item already exists in the cart, update its quantity
        const existingItem = state.items[existingItemIndex];
        const requestedQuantity = existingItem.quantity + quantity;
        existingItem.stock = normalizedStock ?? existingItem.stock;

        if (normalizedStock !== undefined) {
          existingItem.inStock = normalizedStock > 0;
          if (normalizedStock > 0) {
            existingItem.quantity = Math.min(requestedQuantity, normalizedStock);
          }
        } else {
          existingItem.inStock = existingItem.inStock ?? true;
          existingItem.quantity = requestedQuantity;
        }
      } else {
        // Use variant image first (e.g. variant.image[0] or variant.image), then product.image, then fallback
        const variantWithImage = variant as Variant & { image?: string | string[] };
        const image =
          (Array.isArray(variantWithImage?.image) ? variantWithImage.image?.[0] : variantWithImage?.image) ??
          product?.image ??
          'https://picsum.photos/200';

        const requestedQuantity = Math.max(1, quantity);
        const resolvedQuantity =
          normalizedStock !== undefined && normalizedStock > 0
            ? Math.min(requestedQuantity, normalizedStock)
            : requestedQuantity;

        // If it's a new item, add it to the cart
        state.items.push({
          _id: product._id,
          name: product.name,
          image: typeof image === 'string' ? image : 'https://picsum.photos/200',
          price: variant.price,
          stock: normalizedStock,
          quantity: resolvedQuantity,
          selected: true,
          shopId: product.shop ?? product.shopId,
          size: variant.size,
          color: variant.color,
          variantId: variant._id,
          inStock: normalizedStock === undefined ? true : normalizedStock > 0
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
          const normalizedStock = normalizeStock(item.stock);
          if (normalizedStock !== undefined) {
            item.inStock = normalizedStock > 0;
            item.quantity =
              normalizedStock > 0 ? Math.min(quantity, normalizedStock) : Math.min(item.quantity, quantity);
          } else {
            item.inStock = item.inStock ?? true;
            item.quantity = quantity;
          }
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

function normalizeStock(stock: unknown): number | undefined {
  if (typeof stock !== 'number' || !Number.isFinite(stock) || stock < 0) {
    return undefined;
  }
  return Math.floor(stock);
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
