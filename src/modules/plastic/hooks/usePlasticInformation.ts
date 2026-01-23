import { useMemo, useState } from 'react';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useMutation } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import Api from '../../../services/Api';
import {
  addedPlasticSelector,
  addedPlasticTotalPriceSelector,
  plasticCountTotalSelector,
  plasticIdSelector,
} from '../../../store/plastic/plasticSelectors';
import { setPlasticId } from '../../../store/plastic/plasticSlice';
import { AddPlasticResponseType } from '../../../types/PlasticTypes';
import { CashAndPointsFixture } from '../../../utils/fixtures';
import { parseApiError } from '../../../utils/helpers';

import { PlasticStackParamList } from '../PlasticStackNavigator';
import {
  selectQrCodeData,
  setPlasticSupplyData,
  setQrCode,
} from '../../../store/plastic/userPlasticSlice';
import Toast from 'react-native-toast-message';

export const usePlasticInformation = () => {
  const dispatch = useAppDispatch();
  const { params } = useRoute<RouteProp<any>>();
  const { navigate, goBack } = useNavigation<NavigationProp<PlasticStackParamList>>();
  const [modalVisible, setModalVisible] = useState(false);
  const [modalText, setModalText] = useState('');
  const { data } = params || {};
  const { plastics: addedPlastics, plasticId } = params || {};
  if (!plasticId) {
    return;
  }
  const { totalPlastic, totalPrice } = addedPlastics.reduce(
    (acc: any, plastic: any) => {
      acc.totalPlastic += plastic.quantity;
      acc.totalPrice += plastic.quantity * plastic.perUnitPrice;
      return acc;
    },
    { totalPlastic: 0, totalPrice: 0 }
  );

  // const totalPrice = useSelector(addedPlasticTotalPriceSelector);
  // const totalPlastic = useSelector(plasticCountTotalSelector);
  const userQrCode = useSelector(selectQrCodeData);

  const addPlastics = useMutation({ mutationFn: Api.addPlastics });
  const updatePlastics = useMutation({ mutationFn: Api.updatePlastics });
  const updatePlasticRatios = useMutation({ mutationFn: Api.updatePlasticRatios });

  const [selectedRatio, setSelectedRatio] = useState<(typeof CashAndPointsFixture)[0]>(
    CashAndPointsFixture[0]
  );

  const isLoading =
    updatePlastics.isLoading || updatePlasticRatios.isLoading || addPlastics.isLoading;
  const onPressRatio = (ratio: (typeof CashAndPointsFixture)[0]) => {
    setSelectedRatio(ratio);
  };

  const errorMessage = useMemo(
    () =>
      parseApiError(addPlastics.error) ||
      parseApiError(updatePlastics.error) ||
      parseApiError(updatePlasticRatios.error),
    [addPlastics, updatePlasticRatios, updatePlastics]
  );

  const onSuccessPlastics = async (data: any) => {
    // dispatch(setPlasticSupplyData(data.data));

    // console.log(data.data, 'llllllllll');
    // dispatch(setQrCode(data.data.plasticQrCode));
    try {
      // navigate('PlasticQRCode', {
      //   plasticInformation: data.data,
      //   location: params?.location,
      // });
      goBack();
      Toast.show({
        type: 'success',
        text1: 'Plastic Deposit Changed Successfully',
      });
    } catch (error) {
      console.error('Error fetching user QR code:', error);
    }
  };

  const onErrorPlastics = (error: any) => {
    if (error.response.status === 409) {
      setModalText('You already have a pending plastic delivery');
    } else {
      setModalText('Error Occured. Please try again');
    }
    modalClose();
  };

  const modalClose = () => {
    setModalVisible(!modalVisible);
  };

  const getTotalCp = () => {
    return data?.totalCp;
  };

  const onPressConfirm = () => {
    const commonParams = {
      communityPointRatio: selectedRatio.point * 100,
      virtualMoneyRatio: selectedRatio.cash * 100,
      plasticAgent: params?.data?.plasticAgent,
      plastics: addedPlastics.map((item: any) => ({
        size: item?.size,
        quantity: item?.quantity,
      })),
    };

    // if (plasticId) {
    //   updatePlastics.mutate(
    //     { plasticId, ...commonParams },
    //     {
    //       onSuccess: onSuccessPlastics,
    //     },
    //   );

    //   return;
    // }
    addPlastics.mutate(commonParams, {
      onSuccess: onSuccessPlastics,
      onError: onErrorPlastics,
    });
  };

  return {
    isLoading,
    totalPrice,
    totalPlastic,
    onPressRatio,
    errorMessage,
    addedPlastics,
    selectedRatio,
    onPressConfirm,
    modalVisible,
    modalClose,
    modalText,
    getTotalCp,
  };
};
