import React, { useState } from 'react';
import Header from '../../../components/Header/Header';
import { CustomReferenceButton } from '../../../modules/requestReference/components/CustomReferenceButton';
import { View, Text, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { height } from '../../../utils/helpers';
import { moderateScale } from '../../../utils/helpers';
import { useUserProfileActions } from '../hooks/useUserProfileActions';
import Screen from '../../../components/Screen';

export const FeedbackScreen = () => {
  const { handleDeleteAccount } = useUserProfileActions();
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const isSmallScreen = height < 700;
  
  const onDeleteAccount = async () => {
    setIsLoading(true);
    setErrorMessage('');
    
    const result = await handleDeleteAccount(feedback);
    setIsLoading(false);
    
    if (!result.success) {
      setErrorMessage(result?.error?.data || 'Failed to delete account. Please try again.');
    }
  };
  
  return (
    <Screen statusBarStyle="dark-content"><ScrollView className="px-6" contentContainerStyle={{ flexGrow: 1 }}>
      <Header
        showBackIcon
        centerComponent={
          <Text style={{ fontSize: 16, fontWeight: '700', marginTop: 2 }}>Feedback</Text>
        }
      />
      <View className={`justify-between flex-1 ${isSmallScreen ? 'mb-20 mt-12' : 'mb-32 mt-20'}`}>
        <View className="px-4 flex-column gap-4">
          <Text className="text-base font-bold">Why are you leaving us?</Text>
          <TextInput
            placeholder="Write your feedback here...."
            placeholderTextColor={'gray'}
            className="h-72 border-black rounded-3xl py-4 px-3 font-normal"
            textAlignVertical="top"
            style={{
              borderWidth: 1,
              color: 'black',
              fontSize: moderateScale(22),
            }}
            value={feedback}
            onChangeText={setFeedback}
            multiline
          />
          
          {errorMessage ? (
            <Text className="text-red-600 text-center mt-2">{errorMessage}</Text>
          ) : null}
        </View>
        
        <View className="items-center">
          <CustomReferenceButton
            title={isLoading ? "Processing..." : "Delete account"}
            customContainerClass={'border-0 bg-red-600 w-4/5'}
            customTextClass={'text-white font-normal'}
            onPress={onDeleteAccount}
            disabled={isLoading}
          />
          
          {isLoading && (
            <ActivityIndicator size="small" color="#FF0000" style={{ marginTop: 10 }} />
          )}
        </View>
      </View>
    </ScrollView></Screen>
  );
};
