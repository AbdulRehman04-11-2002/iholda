import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, SafeAreaView, Alert } from 'react-native';
import ArrowLeft from 'react-native-vector-icons/MaterialIcons';
import Info from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDeliveryAddress } from '../hooks/useDeliveryAddress';

const DeliveryAddressScreen = () => {
  const navigation = useNavigation();
  const { 
    delivery, 
    savedAddresses, 
    recentAddresses,
    selectAddress,
    selectPickupLocation,
    saveNewAddress
  } = useDeliveryAddress();
  
  // Form state
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  
  // Selection state
  const [selectedOption, setSelectedOption] = useState<string | null>(
    delivery.type === 'address' ? 'address' : 
    delivery.type === 'pickup' ? `pickup-${delivery.selectedPickupId}` : null
  );
  
  // Pickup locations (could be fetched from an API)
  const pickupLocations = [
    {
      id: 1,
      name: 'Cartpo seller name',
      type: 'Restaurant',
      location: 'S905-Buea',
      hours: 'Open • Closes 22:00',
      image: 'https://via.placeholder.com/150'
    },
    {
      id: 2,
      name: 'Cartpo seller',
      type: 'Restaurant',
      location: 'S9',
      hours: 'Open • Closes',
      image: 'https://via.placeholder.com/150'
    }
  ];

  // Pre-fill form with existing address if editing
  useEffect(() => {
    if (delivery.type === 'address' && delivery.addressDetails) {
      const details = delivery.addressDetails;
      setAddressLine1(details.addressLine1 || '');
      setAddressLine2(details.addressLine2 || '');
      setCity(details.city || '');
      setPostalCode(details.postalCode || '');
      setPhoneNumber(details.phoneNumber || '');
      setIsDefault(details.isDefault || false);
    } else {
      // Set default phone number from user profile (could be fetched)
      setPhoneNumber('+44 767497998');
    }
  }, [delivery]);

  const validateForm = () => {
    if (!addressLine1) {
      Alert.alert('Error', 'Please enter your address');
      return false;
    }
    
    if (!city) {
      Alert.alert('Error', 'Please enter your city');
      return false;
    }
    
    if (!postalCode) {
      Alert.alert('Error', 'Please enter your postal code');
      return false;
    }
    
    if (!phoneNumber) {
      Alert.alert('Error', 'Please enter your phone number');
      return false;
    }
    
    return true;
  };

  const handleConfirm = () => {
    if (selectedOption) {
      if (selectedOption === 'address') {
        // If manual address is selected
        if (validateForm()) {
          const newAddress = saveNewAddress({
            addressLine1,
            addressLine2,
            city,
            postalCode,
            phoneNumber,
            isDefault,
            label: 'Home' // Default label
          });
          
          navigation.navigate('CheckoutScreen');
        }
      } else if (selectedOption.startsWith('pickup-')) {
        // If pickup location is selected
        const locationId = parseInt(selectedOption.split('-')[1]);
        const location = pickupLocations.find(loc => loc.id === locationId);
        
        if (location) {
          selectPickupLocation(location);
        }
      }
    } else {
      Alert.alert('Error', 'Please select a delivery method');
    }
  };

  // Render a saved address item
  const renderSavedAddress = (address) => (
    <TouchableOpacity
      key={address.id}
      className="border border-gray-200 rounded-lg p-3 mb-3"
      onPress={() => {
        selectAddress(address);
      }}
    >
      <View className="flex-row justify-between">
        <View>
          <Text className="font-medium">{address.label || 'Address'}</Text>
          <Text className="text-gray-600">{address.addressLine1}</Text>
          {address.addressLine2 && <Text className="text-gray-600">{address.addressLine2}</Text>}
          <Text className="text-gray-600">{address.city}, {address.postalCode}</Text>
          <Text className="text-gray-600">{address.phoneNumber}</Text>
        </View>
        <View className="justify-center">
          {address.isDefault && (
            <View className="bg-green-100 px-2 py-1 rounded">
              <Text className="text-green-700 text-xs">Default</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full ">
        <TouchableOpacity onPress={() => navigation.goBack()} className="pr-4 flex-row items-center absolute left-4 z-10">
          <ArrowLeft size={28} name="chevron-left" />
          <Text className='text-black text-[17px] mb-[1px] -ml-1'>Back</Text>
        </TouchableOpacity>
        <Text className="text-[18px] font-medium flex-1 text-center">Delivery Address</Text>
      </View>
      
      <ScrollView className="flex-1">
        {/* Saved Addresses Section */}
        {savedAddresses.length > 0 && (
          <View className="p-4">
            <Text className="text-sm text-gray-500 mb-2">Saved Addresses</Text>
            {savedAddresses.map(renderSavedAddress)}
          </View>
        )}
        
        {/* New Address Section */}
        <View className="p-4">
          <Text className="text-sm text-gray-500 mb-2">Add New Address</Text>
          
          <View className="mb-3">
            <Text className="mb-1 text-sm font-medium">Address line 1</Text>
            <TextInput
              placeholderTextColor={'gray'}
              className="border border-gray-300 rounded-md p-3 text-base text-black"
              value={addressLine1}
              onChangeText={setAddressLine1}
              placeholder="Street address"
            />
          </View>
          
          <View className="mb-3">
            <Text className="mb-1 text-sm font-medium">Address line 2 (Optional)</Text>
            <TextInput
              placeholderTextColor={'gray'}
              className="border border-gray-300 rounded-md p-3 text-base text-black"
              value={addressLine2}
              onChangeText={setAddressLine2}
              placeholder="Apartment, suite, etc."
            />
          </View>
          
          <View className="mb-3">
            <Text className="mb-1 text-sm font-medium">Postal code</Text>
            <TextInput
              placeholderTextColor={'gray'}
              className="border border-gray-300 rounded-md p-3 text-base text-black"
              placeholder="Input"
              value={postalCode}
              onChangeText={setPostalCode}
            />
          </View>
          
          <View className="mb-3">
            <Text className="mb-1 text-sm font-medium">Town/City</Text>
            <TextInput
              placeholderTextColor={'gray'}
              className="border border-gray-300 rounded-md p-3 text-base text-black"
              placeholder="Input"
              value={city}
              onChangeText={setCity}
            />
          </View>
          
          <View className="mb-3">
            <Text className="mb-1 text-sm font-medium">Phone number</Text>
            <TextInput
              placeholderTextColor={'gray'}
              className="border border-gray-300 rounded-md p-3 text-base text-black"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="+44 000000000"
              keyboardType="phone-pad"
            />
          </View>
          
          <View className="mb-6 flex-row items-center">
            <TouchableOpacity 
              onPress={() => setIsDefault(!isDefault)}
              className="flex-row items-center"
            >
              <View className={`w-5 h-5 rounded border ${isDefault ? 'bg-black border-black' : 'border-gray-400'} mr-2 items-center justify-center`}>
                {isDefault && <Text className="text-white">✓</Text>}
              </View>
              <Text>Set as default address</Text>
            </TouchableOpacity>
          </View>
          
          <View className="items-center mb-4">
            <Text className="text-lg font-medium">Or</Text>
          </View>
          
          <View className="mb-2 flex-row justify-between items-center">
            <Text className="text-sm text-gray-500">Select a Pickup location</Text>
            <View className="flex-row items-center">
              <TouchableOpacity className="mr-1">
                <Text className="text-blue-500">view map</Text>
              </TouchableOpacity>
              <Info size={16} name='info' />
            </View>
          </View>
          
          <View className="flex-row mb-6 space-x-2">
            {pickupLocations.map((location) => (
              <TouchableOpacity 
                key={location.id}
                className="border border-gray-200 rounded-lg flex-1"
                onPress={() => setSelectedOption(`pickup-${location.id}`)}
              >
                <View className="relative">
                  <Image 
                    source={{ uri: location.image }} 
                    className="h-32 w-full rounded-t-lg"
                  />
                  <View className="absolute right-2 top-2">
                    <View className={`h-6 w-6 rounded-full border ${selectedOption === `pickup-${location.id}` ? 'bg-blue-500 border-white' : 'bg-white border-gray-300'}`} />
                  </View>
                </View>
                <View className="p-2">
                  <Text className="font-medium">{location.name}</Text>
                  <Text className="text-sm text-gray-500">Type • {location.type}</Text>
                  <Text className="text-sm text-gray-500">Location • {location.location}</Text>
                  <Text className="text-sm text-green-600">{location.hours}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
      
      <View className="p-4 border-t border-gray-200">
        <TouchableOpacity 
          className="bg-black py-4 rounded-full items-center"
          onPress={handleConfirm}
        >
          <Text className="text-white font-medium">Confirm</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default DeliveryAddressScreen;