import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { 
  setDeliveryAddress, 
  setDeliveryAddressDetails, 
  setPickupLocation,
  addSavedAddress,
  updateSavedAddress,
  removeSavedAddress,
  Address,
  PickupLocation
} from '../../../store/shopping/checkoutslice';
import { RootState } from '../../../store/store';
import 'react-native-get-random-values'; // Polyfill for crypto.getRandomValues
import { v4 as uuidv4 } from 'uuid';

export const useDeliveryAddress = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  
  // Selectors
  const delivery = useSelector((state: RootState) => state.checkout.delivery);
  const savedAddresses = useSelector((state: RootState) => state.checkout.savedAddresses);
  const recentAddresses = useSelector((state: RootState) => state.checkout.recentAddresses);
  
  // Helper functions
  const selectAddress = (address: Address) => {
    dispatch(setDeliveryAddressDetails(address));
    navigation.navigate('CheckoutScreen');
  };
  
  const selectPickupLocation = (location: PickupLocation) => {
    dispatch(setPickupLocation(location));
    navigation.navigate('CheckoutScreen');
  };
  
  const saveNewAddress = (addressData: Omit<Address, 'id'>) => {
    const newAddress: Address = {
      ...addressData,
      id: uuidv4(), // Generate a unique ID
    };
    
    dispatch(addSavedAddress(newAddress));
    dispatch(setDeliveryAddressDetails(newAddress));
    
    return newAddress;
  };
  
  const updateAddress = (address: Address) => {
    dispatch(updateSavedAddress(address));
    return address;
  };
  
  const deleteAddress = (addressId: string) => {
    dispatch(removeSavedAddress(addressId));
  };
  
  const getDefaultAddress = () => {
    return savedAddresses.find(address => address.isDefault);
  };
  
  const formatAddressForDisplay = (address: Address) => {
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.postalCode
    ].filter(Boolean);
    
    return parts.join(', ');
  };
  
  // Return the hook API
  return {
    // State
    delivery,
    savedAddresses,
    recentAddresses,
    
    // Actions
    selectAddress,
    selectPickupLocation,
    saveNewAddress,
    updateAddress,
    deleteAddress,
    getDefaultAddress,
    formatAddressForDisplay,
  };
};