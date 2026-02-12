import { useSelector } from 'react-redux';

import { userSelector } from '../../../../store/auth/userSelectors';
import { liveSocketGateway } from '../transport/liveSocketGateway';
import { useLiveSession } from '../state/LiveSessionContext';
import { getLiveCapabilities } from '../domain/capabilities';

type CohostCoreActions = {
  requestCohost?: () => void;
  acceptInvite?: () => void;
  declineInvite?: () => void;
  removeCohost?: (cohostId?: string | null) => void;
  fetchPendingRequests?: () => void;
  acceptCohostRequest?: (senderId: string) => void;
  rejectCohostRequest?: (senderId: string) => Promise<void> | void;
  fetchStreamViewers?: (search?: string) => void;
  inviteViewerAsCohost?: (receiverId: string) => void;
};

export const useCohostControls = (coreActions?: CohostCoreActions) => {
  const { state, dispatch } = useLiveSession();
  const { user }: any = useSelector(userSelector);
  const capabilities = getLiveCapabilities(state.mode);

  const requestCohost = () => {
    if (coreActions?.requestCohost) {
      coreActions.requestCohost();
      return;
    }
    if (!capabilities.cohost || !state.channelName) return;
    liveSocketGateway.emitRequestCohost(state.channelName, user?._id);
    dispatch({ type: 'SET_MODAL', payload: { key: 'joinLive', value: false } });
    dispatch({ type: 'SET_MODAL', payload: { key: 'requestSent', value: true } });
  };

  const acceptInvite = () => {
    if (coreActions?.acceptInvite) {
      coreActions.acceptInvite();
      return;
    }
    if (!capabilities.cohost || !state.channelName) return;
    liveSocketGateway.emitAcceptInvite(state.channelName, user?._id);
    dispatch({ type: 'SET_MODAL', payload: { key: 'inviteCohost', value: false } });
  };

  const declineInvite = () => {
    if (coreActions?.declineInvite) {
      coreActions.declineInvite();
      return;
    }
    dispatch({ type: 'PATCH', payload: { inviteData: null } });
    dispatch({ type: 'SET_MODAL', payload: { key: 'inviteCohost', value: false } });
  };

  const removeCohost = (cohostId?: string | null) => {
    if (coreActions?.removeCohost) {
      coreActions.removeCohost(cohostId);
      return;
    }
    if (!capabilities.cohost || !state.channelName || !cohostId) return;
    liveSocketGateway.emitRemoveCohost(state.channelName, user?._id, cohostId);
    dispatch({ type: 'SET_MODAL', payload: { key: 'removeGuest', value: false } });
  };

  const fetchPendingRequests = () => {
    if (!capabilities.cohost) return;
    if (coreActions?.fetchPendingRequests) {
      coreActions.fetchPendingRequests();
      return;
    }
    liveSocketGateway.emitGetPendingRequests(state.channelName, user?._id);
  };

  const acceptCohostRequest = (senderId: string) => {
    if (!capabilities.cohost || !senderId) return;
    if (coreActions?.acceptCohostRequest) {
      coreActions.acceptCohostRequest(senderId);
      return;
    }
    liveSocketGateway.emitAcceptRequest(state.channelName, senderId, user?._id);
  };

  const rejectCohostRequest = async (senderId: string) => {
    if (!capabilities.cohost || !senderId) return;
    if (coreActions?.rejectCohostRequest) {
      await coreActions.rejectCohostRequest(senderId);
    }
  };

  const fetchStreamViewers = (search?: string) => {
    if (!capabilities.cohost) return;
    if (coreActions?.fetchStreamViewers) {
      coreActions.fetchStreamViewers(search);
      return;
    }
    liveSocketGateway.emitGetStreamViewers(state.channelName, user?._id, search);
  };

  const inviteViewerAsCohost = (receiverId: string) => {
    if (!capabilities.cohost || !receiverId) return;
    if (coreActions?.inviteViewerAsCohost) {
      coreActions.inviteViewerAsCohost(receiverId);
      return;
    }
    liveSocketGateway.emitInviteCohost(state.channelName, user?._id, receiverId);
  };

  return {
    cohostEnabled: capabilities.cohost,
    pendingRequests: state.pendingCohostRequests,
    streamViewers: state.streamViewers,
    requestCohost,
    fetchPendingRequests,
    acceptCohostRequest,
    rejectCohostRequest,
    fetchStreamViewers,
    inviteViewerAsCohost,
    acceptInvite,
    declineInvite,
    removeCohost,
  };
};
