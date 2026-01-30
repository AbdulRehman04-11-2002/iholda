import {useEffect} from 'react';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {useAppDispatch} from '../../../hooks/useAppDispatch';
import {useMutation} from '@tanstack/react-query';
import {useSelector} from 'react-redux';
import {
  decreasePlasticCount,
  increasePlasticCount,
  setScannedPlastic,
} from '../../../store/agentPlastic/agentPlasticSlice';
import {
  addedPlasticSelector,
  addedPlasticTotalPriceSelector,
  agentPlasticCountTotalSelector,
  isChangedPlasticSelector,
  plasticsOwnerInformationSelector,
} from '../../../store/agentPlastic/agentSelectors';
import {parseApiError} from '../../../utils/helpers';

import {AgentPlasticStackParamList} from '../AgentPlasticNavigator';
import { plasticApi } from '../../../api/plastic/plastic.api';

export const useAgentPlasticConfirmationActions = () => {
  const dispatch = useAppDispatch();
  const plastics = useSelector(addedPlasticSelector);
  const isChangedPlastic = useSelector(isChangedPlasticSelector);
  const addedPlasticTotalPrice = useSelector(addedPlasticTotalPriceSelector);
  const agentPlasticCountTotal = useSelector(agentPlasticCountTotalSelector);
  const {plasticId, queryId, username} = useSelector(
    plasticsOwnerInformationSelector,
  );
  // const { mutate, isLoading } = useMutation(Api.decodeQrCode);
  const updatePlasticsSizes = useMutation({ mutationFn: plasticApi.updatePlasticsSizes });
  const approvedPlasticDelivery = useMutation({ mutationFn: plasticApi.approvePlasticDelivery });

  const {navigate} =
    useNavigation<NavigationProp<AgentPlasticStackParamList>>();
  const {params} =
    useRoute<
      RouteProp<AgentPlasticStackParamList, 'AgentPlasticConfirmation'>
    >();

  const onPressConfirm = async () => {
    if (!plasticId || !queryId) {
      return;
    }
    const transformedPlastics = plastics.map(item => ({
      size: item.size,
      quantity: item.quantity,
    }));

    if (isChangedPlastic) {
      return await approvedPlasticDelivery.mutateAsync(
        {plasticAgent: plasticId, queryId, plastics: transformedPlastics},
        {
          onSuccess: () => {
            navigate('AgentPlasticApproved', {
              totalPlastic: agentPlasticCountTotal,
              username: params.user.userName,
            });
          },
        },
      );
    }

    await approvedPlasticDelivery.mutateAsync(
      {plasticAgent: plasticId, queryId},
      {
        onSuccess: () => {
          navigate('AgentPlasticApproved', {
            totalPlastic: agentPlasticCountTotal,
            username: params.user.userName,
          });
        },
      },
    );
  };

  useEffect(() => {
    if (params) {
      // mutate(params, {
      //   onSuccess: result => {
      //     dispatch(setScannedPlastic(result));
      //   },
      // });
    }
  }, [params]);

  const onPressDecrease = (size: string | number) =>
    dispatch(decreasePlasticCount(size));

  const onPressIncrease = (size: string | number) =>
    dispatch(increasePlasticCount(size));

  const buttonLoading =
    updatePlasticsSizes.isPending || approvedPlasticDelivery.isPending;

  const errorMessage =
    parseApiError(approvedPlasticDelivery.error) ||
    parseApiError(updatePlasticsSizes.error);

  return {
    plastics,
    username,
    params,
    errorMessage,
    buttonLoading,
    onPressConfirm,
    onPressDecrease,
    onPressIncrease,
    agentPlasticCountTotal,
    addedPlasticTotalPrice,
  };
};
