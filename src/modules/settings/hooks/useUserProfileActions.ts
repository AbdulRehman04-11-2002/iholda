import { useSelector, useDispatch } from 'react-redux';
import { CommonActions, useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { resetToken } from '../../../store/auth/userSlice';
import { setInvitees } from '../../../store/settings/inviteeSlice';
import Clipboard from '@react-native-clipboard/clipboard';
import { storage } from '../../../storage/storage';
import { userSelector } from '../../../store/auth/userSelectors';
import { useState } from 'react';
import { clearUser } from '../../../store/userDataSlice';
import { useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings/settings.api';
import { clearStoredTokens } from '../../../api/client/authToken';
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
        Toast.show({
          type: 'success',
          text1: 'Password changed successfully',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Unexpected error occurred',
        });
      }
    } catch (err) {
      console.log('🚀 ~ handleSubmit ~ err:', err);
      const error = JSON.parse(err.message);
      if (error.message === 'Old password is incorrect') {
        Toast.show({
          type: 'error',
          text1: 'Current Pin is incorrect',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: error.message?.includes('contains an invalid value')
            ? 'Password is too basic'
            : 'Unexpected error occurred',
        });
      }
    }
  };

  const handleReferralCopy = () => {
    Clipboard.setString(userData.referralCode);
    Toast.show({
      type: 'success',
      text1: 'Referral Code Successfully Copied',
    });
  };

  const handleDeleteAccount = async (feedback = '') => {
    try {
      // Call the API to delete account
      const response = await settingsApi.deleteAccount();
      console.log(response, 'Responsedelete account');
      if (response.success) {
        // Clear user data from Redux store
       dispatch(clearUser());
    dispatch(setInvitees({}));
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
      dispatch(setInvitees({}));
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
      dispatch(setInvitees({}));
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

  const handleGetInvitees = async () => {
    try {
      const response: any = await settingsApi.getInvitees();
      const invitedInvitees = response?.data?.data?.filter(
        invitee => invitee.isInviterRewarded === true
      );
      const pendingInvitees = response?.data?.data?.filter(
        invitee => invitee.isInviterRewarded === false
      );
      dispatch(setInvitees({ invitedInvitees, pendingInvitees }));
      console.log('Invitees:', response);
    } catch (error) {
      console.error('API Error:', error);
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
        Toast.show({
          type: 'success',
          text1: 'Payment Account Added',
        });
        navigation.goBack();
      }
    } catch (error) {
      console.error('API Error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error Adding Payment Account',
      });
      navigation.goBack();
    }
  };

  return {
    handleSubmit,
    handleReferralCopy,
    handleDeleteAccount,
    handleGetInvitees,
    handleAddPaymentAccount,
    logout,
    isLoading,
  };
};
