import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUserInfo } from '../../../store/auth/userSlice';
import {
  setClearUsers,
  setGender,
  setInitialSearchUser,
  setReferences,
  setSearchUsers,
  setTotalPages,
  setVerificationData,
} from '../../../store/userReference/userReferenceSlice';
import { debounce } from 'lodash';
import { referencesApi } from '../../../services/references/references.api';

export const useRequestReferenceAction = () => {
  const navigation = useNavigation();
  const [selectedOption, setSelectedOption] = useState(null);
  const [searchText, setSearchText] = useState('');
  const dispatch = useDispatch();
  const userData = useSelector(userSelector)?.user;
  const userReferenceData = useSelector((state: any) => state.userReference.verificationData);
  const totalPages = useSelector((state: any) => state.userReference.totalPages);
  const userGender = useSelector((state: any) => state.userReference.gender);
  const userReferences = useSelector((state: any) => state.userReference.referenceUsers);
  const [isLoading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const searchUsersMutation = useMutation({
    mutationFn: referencesApi.searchUsers,
  });
  const basicVerificationMutation = useMutation({
    mutationFn: referencesApi.basicVerification,
  });
  const selectOption = (option: any) => {
    setSelectedOption(option);
  };

  const debouncedSearch = useCallback(
    debounce(async value => {
      await handleSearchUsers(value);
    }, 400),
    []
  );

  const handleChangeText = async (value: any) => {
    dispatch(setClearUsers());
    await setSearchText(value);
    setPage(1);
    debouncedSearch(value);
  };

  const handleSearchUsers = async (value: any) => {
    if (page === 1) {
      setLoading(true);
    }
    try {
      const payload: any = await searchUsersMutation.mutateAsync({
        searchText: value !== '' ? value : '',
        page,
      });

      const result = payload?.data ?? payload;

      dispatch(setTotalPages(result?.pagination?.totalPages));
      if (page === 1) {
        dispatch(setInitialSearchUser(result?.data ?? []));
      } else {
        dispatch(setSearchUsers(result?.data ?? []));
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const handleNavigation1 = () => {
    if (selectedOption !== null) {
      dispatch(setGender(selectedOption));
      navigation.navigate('BasicVerificationTwo');
    }
  };

  const handleNavigation2 = values => {
    dispatch(setVerificationData(values));
    dispatch(setReferences(null));
    navigation.navigate('BasicVerificationThree');
  };

  const handleAddReference1 = () => {
    const index = 0;
    if (index < userReferences.length) {
      navigation.navigate('AddReference', { index });
    } else if (userReferences.length < 2) {
      navigation.navigate('AddReference', { index });
    }
  };

  const handleAddReference2 = () => {
    const index = 1;
    if (index < userReferences.length) {
      navigation.navigate('AddReference', { index });
    } else if (userReferences.length < 2) {
      navigation.navigate('AddReference', { index });
    }
  };

  const handleFinalNavigation = async () => {
    try {
      const parts = userReferenceData.dob.split('/');
      if (parts.length === 3) {
        const modifiedDob = `${parts[2]}-${parts[1]}-${parts[0]}`;
        const verificationData = {
          gender: userGender,
          fullName: userReferenceData.fullName,
          dob: modifiedDob,
          email: userReferenceData.email,
          city: userReferenceData.city,
          country: userReferenceData.country,
          referenceUsers: userReferences.map((reference: any) => ({
            user: reference._id,
          })),
        };

        const updatedUserData = {
          ...userData,
          basicVerification: verificationData,
        };

        const verificationResult: any = await basicVerificationMutation.mutateAsync(verificationData);
        console.log(verificationResult, 'verificationResult');
        if (verificationResult?.status) {
          navigation.navigate('VerificationComplete');
          dispatch(setUserInfo(updatedUserData));
        } else {
          console.error('Basic verification failed.');
          toast.error('Not Enough CP', {
            description: 'You must have a minimum of 40 CP in your wallet',
          });
          return;
        }
      }
    } catch (error) {
      console.error('Error during basic verification:', error);
      toast.error('Not Enough CP', {
        description: 'You must have a minimum of 40 CP in your wallet',
      });
      return;
    }
  };

  const handleLoadMore = () => {
    if (page < totalPages || totalPages === null) {
      setPage(page + 1);
      handleSearchUsers(searchText);
    }
  };

  const updateReference = (data, index) => {
    dispatch(setReferences({ index, data }));
  };

  return {
    selectedOption,
    selectOption,
    handleNavigation1,
    handleNavigation2,
    handleAddReference1,
    handleAddReference2,
    searchText,
    handleChangeText,
    isLoading,
    handleFinalNavigation,
    handleSearchUsers,
    handleLoadMore,
    updateReference,
  };
};
