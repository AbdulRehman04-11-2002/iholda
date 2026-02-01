import { useMutation } from '@tanstack/react-query';
import { plasticApi } from './plastic.api';

export const useAgentScanMutation = () =>
  useMutation({
    mutationFn: plasticApi.agentScan,
  });

export const useApprovePlasticDeliveryMutation = () =>
  useMutation({
    mutationFn: plasticApi.approvePlasticDelivery,
  });

export const useUpdatePlasticsSizesMutation = () =>
  useMutation({
    mutationFn: plasticApi.updatePlasticsSizes,
  });

