import { useQuery } from '@tanstack/react-query';
import { plasticApi } from './plastic.api';
import { plasticKeys } from './plastic.keys';

export const useCheckUserIsAgentQuery = (agentId: string | undefined) =>
  useQuery({
    queryKey: plasticKeys.agentCount(agentId),
    queryFn: () => plasticApi.checkUserIsAgent(agentId as string),
    refetchOnMount: true,
    enabled: !!agentId,
  });

export const useUpcomingPlasticsQuery = (
  locationId: string | number | undefined,
  enabled = true
) =>
  useQuery({
    queryKey: plasticKeys.upcoming(locationId),
    queryFn: plasticApi.getUpcomingPlastics,
    enabled,
  });
