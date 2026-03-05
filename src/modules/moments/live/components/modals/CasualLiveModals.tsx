import React from 'react';

import LiveRequest from '../../../components/LiveRequestModal';
import HostModal from '../../../components/HostModal';
import GoliveModal from '../../../components/GoliveModal';
import RequestSentModal from '../../../components/RequestSentModal';
import InviteCohostModal from '../../../components/InviteCohostModal';
import { GiftModal } from './GiftModal';

type CasualLiveModalsProps = {
  liveRequestVisible: boolean;
  joinLiveVisible: boolean;
  requestSentVisible: boolean;
  inviteVisible: boolean;
  removeGuestVisible: boolean;
  removeGuestName?: string;
  inviterName?: string;
  inviterPhoto?: string;
  userPhoto?: string;
  onCloseLiveRequest: () => void;
  onCloseJoinLive: () => void;
  onRequestCohost: () => void;
  pendingRequests: any[];
  streamViewers: any[];
  onRefreshPendingRequests: () => void;
  onAcceptCohostRequest: (senderId: string) => void;
  onRejectCohostRequest: (senderId: string) => Promise<void> | void;
  onFetchStreamViewers: (search?: string) => void;
  onInviteViewerAsCohost: (receiverId: string) => void;
  onCloseRequestSent: () => void;
  onAcceptInvite: () => void;
  onDeclineInvite: () => void;
  onCloseRemoveGuest: () => void;
  onConfirmRemoveGuest: () => void;
  giftVisible: boolean;
  onCloseGift: () => void;
  cowrieBalance?: number;
  onSendGift?: (gift: string) => void;
  onRecharge?: (pkg: { cowries: number; price: string }) => void;
};

export const CasualLiveModals = ({
  liveRequestVisible,
  joinLiveVisible,
  requestSentVisible,
  inviteVisible,
  removeGuestVisible,
  removeGuestName,
  inviterName,
  inviterPhoto,
  userPhoto,
  onCloseLiveRequest,
  onCloseJoinLive,
  onRequestCohost,
  pendingRequests,
  streamViewers,
  onRefreshPendingRequests,
  onAcceptCohostRequest,
  onRejectCohostRequest,
  onFetchStreamViewers,
  onInviteViewerAsCohost,
  onCloseRequestSent,
  onAcceptInvite,
  onDeclineInvite,
  onCloseRemoveGuest,
  onConfirmRemoveGuest,
  giftVisible,
  onCloseGift,
  cowrieBalance = 0,
  onSendGift,
  onRecharge,
}: CasualLiveModalsProps) => {
  return (
    <>
      <LiveRequest
        isVisibleLiveRequest={liveRequestVisible}
        setIsVisibleLiveRequest={(value: any) => {
          if (!value) onCloseLiveRequest();
        }}
        pendingRequests={pendingRequests}
        streamViewers={streamViewers}
        onRefreshPendingRequests={onRefreshPendingRequests}
        onAcceptCohostRequest={onAcceptCohostRequest}
        onRejectCohostRequest={onRejectCohostRequest}
        onFetchStreamViewers={onFetchStreamViewers}
        onInviteViewerAsCohost={onInviteViewerAsCohost}
      />

      <GoliveModal
        visible={joinLiveVisible}
        onClose={onCloseJoinLive}
        modalHeading="Join Live"
        modalText="Your followers will be notified that you are going live"
        singleButtonText="Send Request"
        onPressSingleButton={onRequestCohost}
      />

      <RequestSentModal
        visible={requestSentVisible}
        onClose={onCloseRequestSent}
        modalHeading="Request Sent"
        modalText="Your request has been sent."
        modalSubText="You will automatically join the live once your request is accepted."
        buttonText="RETURN"
        onPressButton={onCloseRequestSent}
      />

      <InviteCohostModal
        visible={inviteVisible}
        onClose={onDeclineInvite}
        inviterName={inviterName || ''}
        inviterPhoto={inviterPhoto || ''}
        userPhoto={userPhoto || ''}
        onAccept={onAcceptInvite}
        onDecline={onDeclineInvite}
      />

      <HostModal
        visible={removeGuestVisible}
        onClose={onCloseRemoveGuest}
        modalHeading="Remove guest"
        modalText={`Are you sure you want to remove ${removeGuestName || '@username'} from this Live broadcast?`}
        buttonText="Cancel"
        buttonText1="Remove"
        onPressButton={onCloseRemoveGuest}
        onPressButton1={onConfirmRemoveGuest}
      />

      <GiftModal
        visible={giftVisible}
        onClose={onCloseGift}
        balance={cowrieBalance}
        onSend={gift => onSendGift?.(gift.id)}
        onRecharge={onRecharge}
      />
    </>
  );
};
