import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define the type for a variant
interface Variant {
  _id: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  image?: string | string[];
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

interface CartBucketState {
  items: CartItem[];
  totalAmount: number;
  totalQuantity: number;
  totalSelectedItems: number;
}

export interface LiveCartContext {
  channelName: string | null;
  liveSellerId: string | null;
}

export interface LiveCartState extends CartBucketState {
  context: LiveCartContext;
}

// Define the state type
export interface CartState extends CartBucketState {
  live: LiveCartState;
}

const createEmptyCartBucketState = (): CartBucketState => ({
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
  totalSelectedItems: 0,
});

export const createEmptyLiveCartState = (): LiveCartState => ({
  ...createEmptyCartBucketState(),
  context: {
    channelName: null,
    liveSellerId: null,
  },
});

export const createInitialCartState = (): CartState => ({
  ...createEmptyCartBucketState(),
  live: createEmptyLiveCartState(),
});

// Initial state
const initialState: CartState = createInitialCartState();

const applyCartItemAdd = (
  target: CartBucketState,
  payload: {
    product: any;
    variant: Variant;
    quantity: number;
  }
) => {
  const { product, variant, quantity } = payload;
  const normalizedStock = normalizeStock(variant?.stock);
  const normalizedShopId = normalizeShopId(product?.shopId ?? product?.shop);
  const variantWithImage = variant as Variant & { image?: string | string[] };
  const resolvedImage =
    (Array.isArray(variantWithImage?.image) ? variantWithImage.image?.[0] : variantWithImage?.image) ??
    product?.image ??
    'https://picsum.photos/200';

  const existingItemIndex = target.items.findIndex(
    item => item._id === product._id && item.variantId === variant._id
  );

  if (existingItemIndex >= 0) {
    const existingItem = target.items[existingItemIndex];
    const requestedQuantity = existingItem.quantity + quantity;
    existingItem.stock = normalizedStock ?? existingItem.stock;
    existingItem.image = typeof resolvedImage === 'string' ? resolvedImage : existingItem.image;
    existingItem.shopId = normalizedShopId ?? existingItem.shopId;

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
    const requestedQuantity = Math.max(1, quantity);
    const resolvedQuantity =
      normalizedStock !== undefined && normalizedStock > 0
        ? Math.min(requestedQuantity, normalizedStock)
        : requestedQuantity;

    target.items.push({
      _id: product._id,
      name: product.name,
      image: typeof resolvedImage === 'string' ? resolvedImage : 'https://picsum.photos/200',
      price: variant.price,
      stock: normalizedStock,
      quantity: resolvedQuantity,
      selected: true,
      shopId: normalizedShopId,
      size: variant.size,
      color: variant.color,
      variantId: variant._id,
      inStock: normalizedStock === undefined ? true : normalizedStock > 0,
    });
  }

  updateTotals(target);
};

const applyCartItemRemove = (
  target: CartBucketState,
  payload: { productId: string; variantId: string }
) => {
  const { productId, variantId } = payload;
  target.items = target.items.filter(item => !(item._id === productId && item.variantId === variantId));
  updateTotals(target);
};

const applyCartQuantityUpdate = (
  target: CartBucketState,
  payload: {
    productId: string;
    variantId: string;
    quantity: number;
  }
) => {
  const { productId, variantId, quantity } = payload;
  const item = target.items.find(item => item._id === productId && item.variantId === variantId);

  if (item) {
    if (quantity <= 0) {
      target.items = target.items.filter(item => !(item._id === productId && item.variantId === variantId));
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

  updateTotals(target);
};

const applyToggleItemSelection = (
  target: CartBucketState,
  payload: {
    productId: string;
    variantId: string;
  }
) => {
  const { productId, variantId } = payload;
  const item = target.items.find(item => item._id === productId && item.variantId === variantId);

  if (item) {
    item.selected = !item.selected;
  }

  updateTotals(target);
};

const applyToggleAllSelection = (target: CartBucketState, selected: boolean) => {
  target.items.forEach(item => {
    item.selected = selected;
  });

  updateTotals(target);
};

const clearCartBucket = (target: CartBucketState) => {
  target.items = [];
  target.totalAmount = 0;
  target.totalQuantity = 0;
  target.totalSelectedItems = 0;
};

const applyLiveContext = (
  target: LiveCartState,
  payload: { channelName?: string | null; liveSellerId?: string | null }
) => {
  target.context = {
    channelName: payload.channelName ?? null,
    liveSellerId: payload.liveSellerId ?? null,
  };
};

const isSameLiveContext = (
  target: LiveCartState,
  payload: { channelName?: string | null; liveSellerId?: string | null }
) => {
  return (
    target.context.channelName === (payload.channelName ?? null) &&
    target.context.liveSellerId === (payload.liveSellerId ?? null)
  );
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
      applyCartItemAdd(state, action.payload);
    },
    
    removeFromCart: (state, action: PayloadAction<{ productId: string, variantId: string }>) => {
      applyCartItemRemove(state, action.payload);
    },

    //remove all from cart
    removeAllFromCart: (state) => {
      clearCartBucket(state);
    },
    
    updateQuantity: (state, action: PayloadAction<{ 
      productId: string, 
      variantId: string, 
      quantity: number 
    }>) => {
      applyCartQuantityUpdate(state, action.payload);
    },
    
    toggleSelectItem: (state, action: PayloadAction<{ 
      productId: string, 
      variantId: string 
    }>) => {
      applyToggleItemSelection(state, action.payload);
    },
    
    toggleSelectAll: (state, action: PayloadAction<boolean>) => {
      applyToggleAllSelection(state, action.payload);
    },

    addToLiveCart: (
      state,
      action: PayloadAction<{
        product: any;
        variant: Variant;
        quantity: number;
        channelName?: string | null;
        liveSellerId?: string | null;
      }>
    ) => {
      const { channelName, liveSellerId } = action.payload;

      if (
        state.live.items.length > 0 &&
        !isSameLiveContext(state.live, {
          channelName,
          liveSellerId,
        })
      ) {
        clearCartBucket(state.live);
      }

      applyLiveContext(state.live, { channelName, liveSellerId });
      applyCartItemAdd(state.live, action.payload);
    },

    removeFromLiveCart: (
      state,
      action: PayloadAction<{
        productId: string;
        variantId: string;
      }>
    ) => {
      applyCartItemRemove(state.live, action.payload);

      if (!state.live.items.length) {
        applyLiveContext(state.live, { channelName: null, liveSellerId: null });
      }
    },

    removeAllFromLiveCart: state => {
      clearCartBucket(state.live);
      applyLiveContext(state.live, { channelName: null, liveSellerId: null });
    },

    updateLiveQuantity: (
      state,
      action: PayloadAction<{
        productId: string;
        variantId: string;
        quantity: number;
      }>
    ) => {
      applyCartQuantityUpdate(state.live, action.payload);

      if (!state.live.items.length) {
        applyLiveContext(state.live, { channelName: null, liveSellerId: null });
      }
    },

    toggleSelectLiveItem: (
      state,
      action: PayloadAction<{
        productId: string;
        variantId: string;
      }>
    ) => {
      applyToggleItemSelection(state.live, action.payload);
    },

    toggleSelectAllLive: (state, action: PayloadAction<boolean>) => {
      applyToggleAllSelection(state.live, action.payload);
    },

    setLiveCartContext: (
      state,
      action: PayloadAction<{ channelName?: string | null; liveSellerId?: string | null }>
    ) => {
      applyLiveContext(state.live, action.payload);
    },

    clearLiveCartContext: state => {
      applyLiveContext(state.live, { channelName: null, liveSellerId: null });
    },
    
    
  }
});

// Helper function to update cart totals
function updateTotals(state: CartBucketState) {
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

function normalizeShopId(shop: unknown): string | undefined {
  if (typeof shop === 'string' && shop.length > 0) {
    return shop;
  }

  if (shop && typeof shop === 'object' && '_id' in shop) {
    const shopId = (shop as { _id?: unknown })._id;
    return typeof shopId === 'string' && shopId.length > 0 ? shopId : undefined;
  }

  return undefined;
}

// Export actions and reducer
export const { 
  addToCart, 
  removeFromCart, 
  removeAllFromCart,
  updateQuantity, 
  toggleSelectItem, 
  toggleSelectAll,
  addToLiveCart,
  removeFromLiveCart,
  removeAllFromLiveCart,
  updateLiveQuantity,
  toggleSelectLiveItem,
  toggleSelectAllLive,
  setLiveCartContext,
  clearLiveCartContext,
} = cartSlice.actions;

export default cartSlice.reducer;
