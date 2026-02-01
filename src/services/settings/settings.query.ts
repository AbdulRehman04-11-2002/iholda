import { useQuery } from '@tanstack/react-query';
import { settingsApi } from './settings.api';
import { settingsKeys } from './settings.keys';

export const useInviteesQuery = () =>
  useQuery({
    queryKey: settingsKeys.invitees(),
    queryFn: settingsApi.getInvitees,
  });

