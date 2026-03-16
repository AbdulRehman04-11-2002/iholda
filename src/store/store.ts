import { configureStore } from '@reduxjs/toolkit';
import userSlice from './auth/userSlice';
import momentsSlice from './moments/momentsSlice';
import userReferenceSlice from './userReference/userReferenceSlice';
import notificationSlice from './notification/notificationSlice';
import userDataSlice from './userDataSlice';
import restaurantReviewSlice from './restaurant/restaurantSlice';
import modalSlice from './modal/modalSlice';
import uiSlice from './uiSlice';
import progressSlice from './postProgress/progressSlice';
import chatSlice from './chat/chatSlice';
import chatProgressSlice from './chat/chatProgressSlice';
import retaurantDatailSlice from './restaurant/retaurantDatailSlice';
import goLiveSlice from './golive';
import cartSlice, { createEmptyLiveCartState } from './shopping/shoppingslice';
import checkoutSlice from './shopping/checkoutslice';
import currencySlice from './currency/currencySlice';
import type { CartItem } from './shopping/shoppingslice';
import { storage } from '../storage/storage';

const CART_STORAGE_KEY = 'shoppingSlice:v1';

interface PersistedCartState {
  items: CartItem[];
  totalAmount: number;
  totalQuantity: number;
  totalSelectedItems: number;
}

const normalizeNumber = (value: unknown): number | undefined => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  return value;
};

const normalizeShopId = (value: unknown): string | undefined => {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }

  if (value && typeof value === 'object' && '_id' in value) {
    const shopId = (value as { _id?: unknown })._id;
    return typeof shopId === 'string' && shopId.length > 0 ? shopId : undefined;
  }

  return undefined;
};

const loadPersistedCartState = (): PersistedCartState | undefined => {
  try {
    const raw = storage.getString(CART_STORAGE_KEY);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) {
      return undefined;
    }

    const items: CartItem[] = parsed.items
      .filter((item: any) => item && typeof item === 'object' && item._id)
      .map((item: any) => {
        const stock = normalizeNumber(item.stock);
        const quantity =
          typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
            ? Math.floor(item.quantity)
            : 1;
        const safeQuantity = stock !== undefined && stock > 0 ? Math.min(quantity, stock) : quantity;

        return {
          _id: String(item._id),
          name: typeof item.name === 'string' && item.name.length ? item.name : 'Product',
          image: typeof item.image === 'string' && item.image.length ? item.image : 'https://picsum.photos/200',
          price: typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : 0,
          stock,
          quantity: safeQuantity,
          selected: typeof item.selected === 'boolean' ? item.selected : true,
          shopId: normalizeShopId(item.shopId),
          size: typeof item.size === 'string' ? item.size : '',
          color: typeof item.color === 'string' ? item.color : '',
          variantId: typeof item.variantId === 'string' ? item.variantId : undefined,
          inStock: typeof item.inStock === 'boolean' ? item.inStock : stock === undefined ? true : stock > 0,
          isWishlist: typeof item.isWishlist === 'boolean' ? item.isWishlist : undefined,
        };
      });

    const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
    const totalAmount = items.reduce(
      (total, item) => total + (item.selected ? item.price * item.quantity : 0),
      0
    );
    const totalSelectedItems = items.filter(item => item.selected).length;

    return {
      items,
      totalAmount,
      totalQuantity,
      totalSelectedItems,
    };
  } catch {
    return undefined;
  }
};

const persistedCartState = loadPersistedCartState();

const toPersistableCartState = (state: {
  items: CartItem[];
  totalAmount: number;
  totalQuantity: number;
  totalSelectedItems: number;
}) => ({
  items: state.items,
  totalAmount: state.totalAmount,
  totalQuantity: state.totalQuantity,
  totalSelectedItems: state.totalSelectedItems,
});

export const store = configureStore({
  reducer: {
    user: userSlice,
    moments: momentsSlice,
    userReference: userReferenceSlice,
    notification: notificationSlice,
    userData: userDataSlice,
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
    currency: currencySlice,
  },
  preloadedState: persistedCartState
    ? {
        shoppingSlice: {
          ...persistedCartState,
          live: createEmptyLiveCartState(),
        },
      }
    : undefined,
});

let previousPersistedShoppingState = JSON.stringify(
  toPersistableCartState(store.getState().shoppingSlice)
);
store.subscribe(() => {
  const currentPersistableShoppingState = JSON.stringify(
    toPersistableCartState(store.getState().shoppingSlice)
  );
  if (currentPersistableShoppingState === previousPersistedShoppingState) {
    return;
  }
  previousPersistedShoppingState = currentPersistableShoppingState;
  try {
    storage.set(CART_STORAGE_KEY, currentPersistableShoppingState);
  } catch {}
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
