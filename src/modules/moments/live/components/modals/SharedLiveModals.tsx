import React from 'react';

import { ShareLive } from '../../../components/ShareLive';
import GoliveModal from '../../../components/GoliveModal';
import FollowCreatorPopup from '../../../components/FollowCreatorPopup';

type SharedLiveModalsProps = {
  channelName?: string | null;
  shareVisible: boolean;
  endLiveVisible: boolean;
  streamEndedVisible: boolean;
  showFollowPopup: boolean;
  followed: boolean;
  hostName?: string;
  hostPhoto?: string;
  onFollow: () => void;
  onCloseShare: () => void;
  onCloseEndLive: () => void;
  onCloseStreamEnded: () => void;
  onConfirmEndLive: () => void;
  onConfirmStreamEnded: () => void;
  onCloseFollowPopup: () => void;
};

export const SharedLiveModals = ({
  channelName,
  shareVisible,
  endLiveVisible,
  streamEndedVisible,
  showFollowPopup,
  followed,
  hostName,
  hostPhoto,
  onFollow,
  onCloseShare,
  onCloseEndLive,
  onCloseStreamEnded,
  onConfirmEndLive,
  onConfirmStreamEnded,
  onCloseFollowPopup,
}: SharedLiveModalsProps) => {
  return (
    <>
      <ShareLive
        channelName={channelName as string}
        isVisible={shareVisible}
        setIsVisible={(value: any) => {
          if (!value) onCloseShare();
        }}
      />

      <GoliveModal
        visible={endLiveVisible}
        onClose={onCloseEndLive}
        modalHeading="End Live"
        modalText="Are you sure you want to end this Live broadcast?"
        buttonText="Cancel"
        buttonText1="End"
        onPressButton={onCloseEndLive}
        onPressButton1={onConfirmEndLive}
        buttonColor1="#FF3B30"
      />

      <GoliveModal
        visible={streamEndedVisible}
        onClose={onCloseStreamEnded}
        modalHeading="Stream Ended"
        modalText="The host has ended this live broadcast"
        singleButtonText="OK"
        onPressSingleButton={onConfirmStreamEnded}
      />

      <FollowCreatorPopup
        visible={showFollowPopup && !followed}
        hostName={hostName}
        hostPhoto={hostPhoto}
        onFollow={onFollow}
        onClose={onCloseFollowPopup}
      />
    </>
  );
};
