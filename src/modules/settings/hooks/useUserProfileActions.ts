import { useSelector, useDispatch } from 'react-redux';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { toast } from 'sonner-native';
import { resetToken } from '../../../store/auth/userSlice';
import Clipboard from '@react-native-clipboard/clipboard';
import { storage } from '../../../storage/storage';
import { userSelector } from '../../../store/auth/userSelectors';
import { useState } from 'react';
import { clearUser } from '../../../store/userDataSlice';
import { useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings/settings.api';
import { clearStoredTokens } from '../../../api/client/authToken';
import { getApiErrorMessage } from '../../../api/client/error';
import axios from 'axios';
import { authKeys } from '../../../api/auth/auth.keys';

export const useUserProfileActions = () => {
  const userInfo = useSelector(userSelector);
  const userData = userInfo?.user;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (values: any) => {
    const { oldPassword, newPassword, confirmPassword } = values;
    console.log(oldPassword, newPassword, confirmPassword, 'passwords')
    try {
      const result: any = await settingsApi.changePassword({
        oldPassword: oldPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword,
      });
      console.log('🚀 ~ handleSubmit ~ result:', result);
      if (result?.status) {
        toast.success('Password changed successfully');
        navigation.goBack();
      } else {
        toast.error('Unexpected error occurred');
      }
    } catch (err) {
      console.log('🚀 ~ handleSubmit ~ err:', err);
      const message = getApiErrorMessage(err, 'Unexpected error occurred');
      const apiData = axios.isAxiosError(err) ? (err.response?.data as any) : undefined;
      const dataMessage = apiData?.data?.message ?? apiData?.message ?? message;
      const displayMessage =
        dataMessage === 'Invalid old password' || dataMessage === 'Old password is incorrect'
          ? 'Current password is incorrect'
          : dataMessage?.includes('contains an invalid value')
            ? 'Password is too basic'
            : typeof dataMessage === 'string' && dataMessage.trim()
              ? dataMessage
              : 'Unexpected error occurred';
      toast.error(displayMessage);
    }
  };

  const handleReferralCopy = () => {
    Clipboard.setString(userData.referralCode);
    toast.success('Referral Code Successfully Copied');
  };

  const handleDeleteAccount = async (feedback = '') => {
    try {
      // Call the API to delete account
      const response = await settingsApi.deleteAccount();
      console.log(response, 'Responsedelete account');
      if (response.success) {
        // Clear user data from Redux store
       dispatch(clearUser());
    dispatch(resetToken());
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      })
    );
        
        return { success: true };
      } else {
        // Return the error from API
        console.log("Delete account failed:", response.error);
        return { 
          success: false, 
          error: response.error || 'Failed to delete account. Please try again.' 
        };
      }
    } catch (error) {
      console.log("Error in handleDeleteAccount:", error);
      return { 
        success: false, 
        error: error.message || 'An unexpected error occurred. Please try again.'
      };
    }
  };

  const logout = async () => {
    const result = storage.getString('tokensAndQueryId');
    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));

    setLoading(true);
    const requestBody = {
      fcmToken: userInfo.fcmToken,
    };
    
    try {
      const response = await settingsApi.logout(requestBody, accessToken);
      console.log('Logout response:', response);
      
      // Clear user data regardless of response (logout should always clear local data)
      dispatch(clearUser());
      dispatch(resetToken());
      
      // Delete tokens from storage
      try {
        (storage as any).delete('tokensAndQueryId');
      } catch (storageError) {
        console.error('Error deleting storage:', storageError);
        // Try alternative method if delete fails
        try {
          storage.set('tokensAndQueryId', '');
        } catch (e) {
          console.error('Failed to clear storage:', e);
        }
      }
      
      clearStoredTokens();
      
      setLoading(false);
      queryClient.clear();
      
      // Navigate to Auth screen using CommonActions.reset (same as delete account)
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Auth' }],
        })
      );
      
      return true;
    } catch (error) {
      setLoading(false);
      console.error('An error occurred during logout:', error);
      
      // Even if API call fails, clear local data and navigate to Auth
      dispatch(clearUser());
      dispatch(resetToken());
      
      // Delete tokens from storage
      try {
        (storage as any).delete('tokensAndQueryId');
      } catch (storageError) {
        console.error('Error deleting storage:', storageError);
        try {
          storage.set('tokensAndQueryId', '');
        } catch (e) {
          console.error('Failed to clear storage:', e);
        }
      }
      
      clearStoredTokens();
      queryClient.clear();
      
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Auth' }],
        })
      );
      
      return false;
    }
  };

  const handleAddPaymentAccount = async values => {
    const paymentAccountData = {
      number: values.number,
      default: 'mtn',
      confirmNumber: values.confirmNumber,
    };

    const allPaymentAccounts = [...userData.linkedPaymentAccounts, paymentAccountData];

    try {
      const result: any = await settingsApi.setPaymentAccount({
        number: values.number,
        paymentDefault: 'mtn',
        confirmNumber: values.confirmNumber,
        previousAccounts: userData.linkedPaymentAccounts,
      });

      if (result.message === 'payment account added') {
        queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
        toast.success('Payment Account Added');
        navigation.goBack();
      }
    } catch (error) {
      console.error('API Error:', error);
      toast.error('Error Adding Payment Account');
      navigation.goBack();
    }
  };

  return {
    handleSubmit,
    handleReferralCopy,
    handleDeleteAccount,
    handleAddPaymentAccount,
    logout,
    isLoading,
  };
};
