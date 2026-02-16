import { useSelector, useDispatch } from 'react-redux';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { toast } from 'sonner-native';
import { resetToken } from '../../../store/auth/userSlice';
import Clipboard from '@react-native-clipboard/clipboard';
import { storage } from '../../../storage/storage';
import { userSelector } from '../../../store/auth/userSelectors';
import { useState } from 'react';
import { clearUser } from '../../../store/userDataSlice';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../services/settings/settings.api';
import { clearStoredTokens } from '../../../services/client/authToken';
import { authKeys } from '../../../services/auth/auth.keys';
import { getApiErrorMessage, UNEXPECTED_ERROR_MESSAGE } from '../../../services/client/error';
import { removeAllFromCart, removeAllFromLiveCart } from '../../../store/shopping/shoppingslice';

const CART_STORAGE_KEY = 'shoppingSlice:v1';

export const useUserProfileActions = () => {
  const userInfo = useSelector(userSelector);
  const userData = userInfo?.user;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const changePasswordMutation = useMutation({
    mutationFn: settingsApi.changePassword,
  });
  const deleteAccountMutation = useMutation({
    mutationFn: settingsApi.deleteAccount,
  });
  const logoutMutation = useMutation({
    mutationFn: ({ requestBody, accessToken }: { requestBody: any; accessToken: string | undefined }) =>
      settingsApi.logout(requestBody, accessToken),
  });
  const setPaymentAccountMutation = useMutation({
    mutationFn: settingsApi.setPaymentAccount,
  });

  const handleSubmit = async (values: any) => {
    const { oldPassword, newPassword, confirmPassword } = values;
    console.log(oldPassword, newPassword, confirmPassword, 'passwords');
    try {
      const result: any = await changePasswordMutation.mutateAsync({
        oldPassword: oldPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword,
      });
      console.log('🚀 ~ handleSubmit ~ result:', result);
      if (result?.status) {
        toast.success('Password changed successfully');
        navigation.goBack();
      } else {
        toast.error(UNEXPECTED_ERROR_MESSAGE);
      }
    } catch (err) {
      console.log('🚀 ~ handleSubmit ~ err:', err);
      const message = getApiErrorMessage(err);
      if (message === 'Old password is incorrect') {
        toast.error('Current Pin is incorrect');
      } else if (message?.includes('contains an invalid value')) {
        toast.error('Password is too basic');
      } else {
        toast.error(message);
      }
    }
  };

  const handleReferralCopy = () => {
    Clipboard.setString(userData.referralCode);
    toast.success('Referral Code Successfully Copied');
  };

  const handleDeleteAccount = async (feedback = '') => {
    try {
      // Call the API to delete account
      const response = await deleteAccountMutation.mutateAsync();
      console.log(response, 'Responsedelete account');
      if (response.success) {
        // Clear user data from Redux store
        dispatch(clearUser());
        dispatch(resetToken());
        dispatch(removeAllFromCart());
        dispatch(removeAllFromLiveCart());
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Auth' }],
          })
        );

        return { success: true };
      } else {
        // Return the error from API
        console.log('Delete account failed:', response.error);
        return {
          success: false,
          error: response.error || 'Failed to delete account. Please try again.',
        };
      }
    } catch (error) {
      console.log('Error in handleDeleteAccount:', error);
      return {
        success: false,
        error: getApiErrorMessage(error),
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
      const response = await logoutMutation.mutateAsync({ requestBody, accessToken });
      console.log('Logout response:', response);

      // Clear user data regardless of response (logout should always clear local data)
      dispatch(clearUser());
      dispatch(resetToken());
      dispatch(removeAllFromCart());
      dispatch(removeAllFromLiveCart());

      // Delete tokens from storage
      try {
        (storage as any).delete('tokensAndQueryId');
        (storage as any).delete(CART_STORAGE_KEY);
      } catch (storageError) {
        console.error('Error deleting storage:', storageError);
        // Try alternative method if delete fails
        try {
          storage.set('tokensAndQueryId', '');
          storage.set(CART_STORAGE_KEY, '');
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
      dispatch(removeAllFromCart());
      dispatch(removeAllFromLiveCart());

      // Delete tokens from storage
      try {
        (storage as any).delete('tokensAndQueryId');
        (storage as any).delete(CART_STORAGE_KEY);
      } catch (storageError) {
        console.error('Error deleting storage:', storageError);
        try {
          storage.set('tokensAndQueryId', '');
          storage.set(CART_STORAGE_KEY, '');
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
      const result: any = await setPaymentAccountMutation.mutateAsync({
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
