import { useSelector } from 'react-redux';

import { userSelector } from '../../../../store/auth/userSelectors';
import { liveSocketGateway } from '../transport/liveSocketGateway';
import { useLiveSession } from '../state/LiveSessionContext';
import { getLiveCapabilities } from '../domain/capabilities';

export const useCohostControls = () => {
  const { state, dispatch } = useLiveSession();
  const { user }: any = useSelector(userSelector);
  const capabilities = getLiveCapabilities(state.mode);

  const requestCohost = () => {
    if (!capabilities.cohost || !state.channelName) return;
    liveSocketGateway.emitRequestCohost(state.channelName, user?._id);
    dispatch({ type: 'SET_MODAL', payload: { key: 'joinLive', value: false } });
    dispatch({ type: 'SET_MODAL', payload: { key: 'requestSent', value: true } });
  };

  const acceptInvite = () => {
    if (!capabilities.cohost || !state.channelName) return;
    liveSocketGateway.emitAcceptInvite(state.channelName, user?._id);
    dispatch({ type: 'SET_MODAL', payload: { key: 'inviteCohost', value: false } });
  };

  const declineInvite = () => {
    dispatch({ type: 'PATCH', payload: { inviteData: null } });
    dispatch({ type: 'SET_MODAL', payload: { key: 'inviteCohost', value: false } });
  };

  const removeCohost = (cohostId?: string | null) => {
    if (!capabilities.cohost || !state.channelName || !cohostId) return;
    liveSocketGateway.emitRemoveCohost(state.channelName, user?._id, cohostId);
    dispatch({ type: 'SET_MODAL', payload: { key: 'removeGuest', value: false } });
  };

  return {
    cohostEnabled: capabilities.cohost,
    requestCohost,
    acceptInvite,
    declineInvite,
    removeCohost,
  };
};
