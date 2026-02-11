import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from './shoppingslice';

// Define types for address management
export interface Address {
  id: string;
  addressLine1: string;
 
  addressLine2?: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
  phoneNumber?: string;
  label?: string; // e.g., "Home", "Work", etc.
}

export interface PickupLocation {
  id: number;
  name: string;
  type: string;
  location: string;
  hours: string;
  image: string;
}

interface DeliveryInfo {
  type: 'address' | 'pickup';
  selectedAddressId?: string;
  selectedPickupId?: number;
  deliveryAddress: string; // Formatted address string for display
  addressDetails?: Address; // Full address details
  pickupDetails?: PickupLocation; // Full pickup details
}

interface LiveOrderDraft {
  productId: string | null;
  selectedUser: any | null;
  deliveryAddress: any | null;
  paymentMethod: string | null;
}

// Define the type for checkout state
interface CheckoutState {
  friendId?: string | null;
  friendOrderRequestId?: string | null;
  directPurchaseItems: CartItem[];
  selectedUserId: string | null;
  selectedUser: any | null;
  liveOrderDraft: LiveOrderDraft;
  delivery: DeliveryInfo;
  paymentMethod: string;
  deliveryFee: number;
  discount: number;
  discountCode: string;
  isDirectPurchaseMode: boolean;
  savedAddresses: Address[];
  recentAddresses: Address[];
}

// Initial state
const initialState: CheckoutState = {
  directPurchaseItems: [],
  selectedUser:null,
  selectedUserId: null,
  liveOrderDraft: {
    productId: null,
    selectedUser: null,
    deliveryAddress: null,
    paymentMethod: null,
  },
  friendId: null,
  friendOrderRequestId: null,
  delivery: {
    type: 'address',
    deliveryAddress: "",
  },
  paymentMethod: "",
  deliveryFee: 0,
  discount: 0,
  discountCode: "",
  isDirectPurchaseMode: false,
  savedAddresses: [],
  recentAddresses: [],
};

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setDirectPurchase: (state, action: PayloadAction<CartItem>) => {
      // Clear existing direct purchase items and add the new one
      state.directPurchaseItems = [normalizeDirectPurchaseItem(action.payload)];
      state.isDirectPurchaseMode = true;
    },
    
    updateDirectPurchaseQuantity: (state, action: PayloadAction<{
      index: number,
      quantity: number
    }>) => {
      const { index, quantity } = action.payload;
      if (state.directPurchaseItems[index]) {
        const currentItem = state.directPurchaseItems[index];
        const normalizedStock = normalizeStock(currentItem.stock);
        const normalizedQuantity = Math.max(1, quantity);
        const safeQuantity =
          normalizedStock === undefined
            ? normalizedQuantity
            : normalizedStock > 0
            ? Math.min(normalizedQuantity, normalizedStock)
            : Math.min(currentItem.quantity, normalizedQuantity);

        state.directPurchaseItems[index] = {
          ...currentItem,
          inStock: normalizedStock === undefined ? currentItem.inStock ?? true : normalizedStock > 0,
          quantity: safeQuantity,
        };
      }
    },
    
    removeDirectPurchaseItem: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      state.directPurchaseItems = state.directPurchaseItems.filter((_, i) => i !== index);
    },
    
    setSelectedUserId: (state, action: PayloadAction<string>) => {
      state.selectedUserId = action.payload;
    },

    setFriendId: (state, action: PayloadAction<string | null>) => {
      state.friendId = action.payload;
    },

    setFriendOrderRequestId: (state, action: PayloadAction<string | null>) => {
      state.friendOrderRequestId = action.payload;
    },

    setSelectedUser: (state, action: PayloadAction<any | null>) => {
      state.selectedUser = action.payload;
    },

    setLiveOrderDraftProduct: (state, action: PayloadAction<string | null>) => {
      const nextProductId = action.payload;
      if (state.liveOrderDraft.productId === nextProductId) return;
      state.liveOrderDraft = {
        productId: nextProductId,
        selectedUser: null,
        deliveryAddress: null,
        paymentMethod: null,
      };
    },

    setLiveOrderSelectedUser: (state, action: PayloadAction<any | null>) => {
      state.liveOrderDraft.selectedUser = action.payload;
    },

    setLiveOrderDeliveryAddress: (state, action: PayloadAction<any | null>) => {
      state.liveOrderDraft.deliveryAddress = action.payload;
    },

    setLiveOrderPaymentMethod: (state, action: PayloadAction<string | null>) => {
      state.liveOrderDraft.paymentMethod = action.payload;
    },

    clearLiveOrderDraft: (state) => {
      state.liveOrderDraft = {
        productId: null,
        selectedUser: null,
        deliveryAddress: null,
        paymentMethod: null,
      };
    },
    
    // Enhanced delivery address actions
    setDeliveryAddress: (state, action: PayloadAction<string>) => {
      state.delivery.deliveryAddress = action.payload;
      state.delivery.type = 'address';
    },
    
    setDeliveryAddressDetails: (state, action: PayloadAction<Address>) => {
      const address = action.payload;
      state.delivery = {
        type: 'address',
        selectedAddressId: address.id,
        deliveryAddress: `${address.addressLine1}, ${address.city} ${address.postalCode}`,
        addressDetails: address
      };
      
      // Add to recent addresses if not already there
      const existingIndex = state.recentAddresses.findIndex(a => a.id === address.id);
      if (existingIndex !== -1) {
        // Move to top if already exists
        const [existing] = state.recentAddresses.splice(existingIndex, 1);
        state.recentAddresses.unshift(existing);
      } else {
        // Add to top if new
        state.recentAddresses.unshift(address);
        // Keep only the last 5 recent addresses
        if (state.recentAddresses.length > 5) {
          state.recentAddresses.pop();
        }
      }
    },
    
    setPickupLocation: (state, action: PayloadAction<PickupLocation>) => {
      const location = action.payload;
      state.delivery = {
        type: 'pickup',
        selectedPickupId: location.id,
        deliveryAddress: `Pickup: ${location.name}, ${location.location}`,
        pickupDetails: location
      };
    },
    
    addSavedAddress: (state, action: PayloadAction<Address>) => {
      const newAddress = action.payload;
      
      // If setting as default, update other addresses
      if (newAddress.isDefault) {
        state.savedAddresses = state.savedAddresses.map(address => ({
          ...address,
          isDefault: false
        }));
      }
      
      // Add the new address
      state.savedAddresses.push(newAddress);
    },
    
    updateSavedAddress: (state, action: PayloadAction<Address>) => {
      const updatedAddress = action.payload;
      const index = state.savedAddresses.findIndex(a => a.id === updatedAddress.id);
      
      if (index !== -1) {
        // If setting as default, update other addresses
        if (updatedAddress.isDefault) {
          state.savedAddresses = state.savedAddresses.map(address => ({
            ...address,
            isDefault: address.id === updatedAddress.id
          }));
        } else {
          state.savedAddresses[index] = updatedAddress;
        }
        
        // Update recent addresses if the address is there
        const recentIndex = state.recentAddresses.findIndex(a => a.id === updatedAddress.id);
        if (recentIndex !== -1) {
          state.recentAddresses[recentIndex] = updatedAddress;
        }
        
        // Update current delivery if it's using this address
        if (state.delivery.selectedAddressId === updatedAddress.id) {
          state.delivery = {
            ...state.delivery,
            deliveryAddress: `${updatedAddress.addressLine1}, ${updatedAddress.city} ${updatedAddress.postalCode}`,
            addressDetails: updatedAddress
          };
        }
      }
    },
    
    removeSavedAddress: (state, action: PayloadAction<string>) => {
      const addressId = action.payload;
      state.savedAddresses = state.savedAddresses.filter(a => a.id !== addressId);
      state.recentAddresses = state.recentAddresses.filter(a => a.id !== addressId);
      
      // Clear current selection if it's the removed address
      if (state.delivery.selectedAddressId === addressId) {
        const defaultAddress = state.savedAddresses.find(a => a.isDefault);
        if (defaultAddress) {
          state.delivery = {
            type: 'address',
            selectedAddressId: defaultAddress.id,
            deliveryAddress: `${defaultAddress.addressLine1}, ${defaultAddress.city} ${defaultAddress.postalCode}`,
            addressDetails: defaultAddress
          };
        } else {
          state.delivery = {
            type: 'address',
            deliveryAddress: ""
          };
        }
      }
    },
    
    setPaymentMethod: (state, action: PayloadAction<string>) => {
      state.paymentMethod = action.payload;
    },
    
    setDeliveryFee: (state, action: PayloadAction<number>) => {
      state.deliveryFee = action.payload;
    },
    
    applyDiscount: (state, action: PayloadAction<{
      code: string,
      amount: number
    }>) => {
      const { code, amount } = action.payload;
      state.discountCode = code;
      state.discount = amount;
    },

    removeDiscount: (state) => {
      state.discount = 0;
      state.discountCode = "";
      // Reset the discount code and amount
    },

    resetCheckoutState: state => {
      state.friendId = null;
      state.friendOrderRequestId = null;
      state.directPurchaseItems = [];
      state.selectedUserId = null;
      state.selectedUser = null;
      state.liveOrderDraft = {
        productId: null,
        selectedUser: null,
        deliveryAddress: null,
        paymentMethod: null,
      };
      state.delivery = {
        type: 'address',
        deliveryAddress: '',
      };
      state.paymentMethod = '';
      state.deliveryFee = 0;
      state.discount = 0;
      state.discountCode = '';
      state.isDirectPurchaseMode = false;
    },
    
  }
});

// Export actions and reducer
export const {
  setDirectPurchase,
  updateDirectPurchaseQuantity,
  removeDirectPurchaseItem,
  setSelectedUserId,
  setDeliveryAddress,
  setDeliveryAddressDetails,
  setPickupLocation,
  addSavedAddress,
  updateSavedAddress,
  removeSavedAddress,
  setPaymentMethod,
  setDeliveryFee,
  applyDiscount,
  removeDiscount,
  setSelectedUser,
  setLiveOrderDraftProduct,
  setLiveOrderSelectedUser,
  setLiveOrderDeliveryAddress,
  setLiveOrderPaymentMethod,
  clearLiveOrderDraft,
  setFriendId,
  setFriendOrderRequestId,
  resetCheckoutState,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;

function normalizeStock(stock: unknown): number | undefined {
  if (typeof stock !== 'number' || !Number.isFinite(stock) || stock < 0) {
    return undefined;
  }
  return Math.floor(stock);
}

function normalizeDirectPurchaseItem(item: CartItem): CartItem {
  const normalizedStock = normalizeStock(item.stock);
  const normalizedQuantity = Math.max(1, item.quantity || 1);
  const safeQuantity =
    normalizedStock !== undefined && normalizedStock > 0
      ? Math.min(normalizedQuantity, normalizedStock)
      : normalizedQuantity;

  return {
    ...item,
    stock: normalizedStock,
    selected: item.selected ?? true,
    inStock: normalizedStock === undefined ? item.inStock ?? true : normalizedStock > 0,
    quantity: safeQuantity,
  };
}
