import React, { useCallback, useState } from 'react';
import { useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';

import { RootState } from '../../../../store/store';
import { useToggleFollowUserMutation } from '../../../../services/profile/profile.mutation';
import { userSelector } from '../../../../store/auth/userSelectors';
import { LiveMode, UnifiedLiveParams } from '../domain/types';
import { SharedLiveLayout } from '../components/SharedLiveLayout';
import { LiveSessionProvider } from '../state/LiveSessionContext';
import { useLiveSessionCore } from '../hooks/useLiveSessionCore';
import { useCohostControls } from '../hooks/useCohostControls';
import { useSellCatalogControls } from '../hooks/useSellCatalogControls';
import { LiveHeader } from '../components/LiveHeader';
import { LiveVideoCanvas } from '../components/LiveVideoCanvas';
import { LiveActivityPanel } from '../components/LiveActivityPanel';
import { LiveComposerBar } from '../components/LiveComposerBar';
import { SellLiveShell } from '../components/mode/SellLiveShell';
import { SharedLiveModals } from '../components/modals/SharedLiveModals';
import { CasualLiveModals } from '../components/modals/CasualLiveModals';
import { SellLiveModals } from '../components/modals/SellLiveModals';
import { HostProfileSheet } from '../components/modals/HostProfileSheet';
import { GiftAnimation } from '../components/GiftAnimation';
import Screen from '../../../../components/Screen';

const toIdString = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);

  return String(
    value?._id ??
      value?.id ??
      value?.userId ??
      value?.coHostId ??
      value?.cohostId ??
      value?.user?._id ??
      value?.userAccount ??
      ''
  );
};

const UnifiedLiveScreenContent = ({
  mode,
  navigation,
  routeParams,
  channelName,
}: {
  mode: LiveMode;
  navigation: any;
  routeParams: UnifiedLiveParams;
  channelName?: string | null;
}) => {
  const navigateToProductDetails = useCallback(
    (productId: string, hostId: string) => {
      if (!channelName || !productId || !hostId) return;
      navigation.navigate('ProductDetailScreen', {
        itemId: productId,
        channelName,
        liveSellerId: hostId,
        isSellLive: true,
      });
    },
    [channelName, navigation]
  );

  const { state, capabilities, actions } = useLiveSessionCore({
    enabled: true,
    navigation,
    routeParams,
    onNavigateProductDetails: navigateToProductDetails,
  });
  const [commentsVisible, setCommentsVisible] = useState(true);
  const [isHostProfileSheetVisible, setIsHostProfileSheetVisible] = useState(false);
  const [hostProfileSheetUserId, setHostProfileSheetUserId] = useState<string | null>(null);
  useKeepAwake();

  const cohostControls = useCohostControls(actions);
  const sellControls = useSellCatalogControls(actions);
  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const { user }: any = useSelector(userSelector);
  const currentUserId = toIdString(user?._id);
  const fallbackViewerCount = (state.users?.length || 0) + (state.cohosts?.length || 0);
  const liveViewerCount = state.viewerCount ?? fallbackViewerCount;
  const hostIdForCatalog = toIdString(
    state.host?._id ?? state.host?.user?._id ?? state.host?.id ?? state.host?.createdBy ?? null
  );
  const isCurrentUserHost = Boolean(hostIdForCatalog && currentUserId && hostIdForCatalog === currentUserId);
  const hostProfileId = toIdString(
    state.host?._id ??
      state.host?.user?._id ??
      state.host?.id ??
      state.host?.createdBy ??
      state.host?.userId ??
      null
  );

  const openLiveProfile = useCallback(
    (targetUserId: string) => {
      if (!targetUserId) return;
      if (targetUserId === currentUserId) {
        navigation.navigate('ProfileStack');
        return;
      }
      setHostProfileSheetUserId(targetUserId);
      setIsHostProfileSheetVisible(true);
    },
    [currentUserId, navigation]
  );

  const handleOpenHostProfile = useCallback(() => {
    if (!hostProfileId) return;
    openLiveProfile(hostProfileId);
  }, [hostProfileId, openLiveProfile]);

  const handleClose = () => {
    if (state.isViewer) {
      actions.leave({ navigateBack: true });
      return;
    }

    actions.setModal('endLive', true);
  };

  const handleFollowHost = async () => {
    const hostId = state.host?._id;
    if (!hostId) return;

    try {
      await toggleFollowAsync({ userId: hostId, followed: state.followed });
      actions.setFollowed(true);
      actions.setShowFollowPopup(false);
    } catch (error) {
      console.log('Failed to follow host:', error);
    }
  };

  const removeGuestId =
    state.removeGuestId?._id ||
    state.removeGuestId?.user?._id ||
    state.removeGuestId?.userId ||
    state.removeGuestId;

  return (
    <Screen
      background="black"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <SharedLiveLayout
        mode={mode}
        header={
          <LiveHeader
            mode={mode}
            host={state.host}
            users={state.users}
            cohosts={state.cohosts}
            viewerCount={liveViewerCount}
            likeCount={state.likeCount || 0}
            isViewer={state.isViewer}
            followed={state.followed}
            channelName={state.channelName}
            liveSellerId={hostIdForCatalog ? String(hostIdForCatalog) : null}
            onPressHost={handleOpenHostProfile}
            onFollow={handleFollowHost}
            onClose={handleClose}
          />
        }
        video={
          <LiveVideoCanvas
            isJoined={state.isJoined}
            isViewer={state.isViewer}
            isCameraEnabled={state.isCameraEnabled}
            isMicEnabled={state.isMicEnabled}
            remoteUids={state.remoteUids}
            selectedRemoteUser={state.selectedRemoteUser}
            remoteVideoMutedMap={state.remoteVideoMutedMap}
            remoteAudioMutedMap={state.remoteAudioMutedMap}
            host={state.host}
            cohosts={state.cohosts}
            userId={user?._id}
            onDoubleTap={state.isViewer && state.isJoined ? actions.sendLike : undefined}
            onFlipCamera={!state.isViewer ? actions.flipCamera : undefined}
            onSelectRemoteUser={actions.setSelectedRemoteUser}
            onPromptRemoveGuest={(guest: any) => {
              actions.setRemoveGuestId(guest);
              actions.setModal('removeGuest', true);
            }}
          />
        }
        activity={
          commentsVisible ? (
            <LiveActivityPanel
              mode={mode}
              activities={state.activities}
              isViewer={state.isViewer}
              emojiEvents={state.emojiEvents}
              onSendEmoji={actions.sendEmoji}
              onConsumeEmoji={actions.shiftEmojiEvent}
              onReplyComment={(reply: any) => {
                actions.setCommentReply(reply);
                actions.setInputFocused(true);
              }}
              onOpenUserProfile={openLiveProfile}
            />
          ) : null
        }
        composer={
          <LiveComposerBar
            mode={mode}
            isViewer={state.isViewer}
            canManageCohostRequests={isCurrentUserHost}
            inputText={state.inputText}
            isMicEnabled={state.isMicEnabled}
            isCameraEnabled={state.isCameraEnabled}
            commentsVisible={commentsVisible}
            onChangeText={actions.setInputText}
            onFocusInput={() => actions.setInputFocused(true)}
            onBlurInput={() => actions.setInputFocused(false)}
            onSendComment={actions.sendComment}
            onToggleCommentsVisibility={() => setCommentsVisible(value => !value)}
            onOpenShare={() => actions.setModal('share', true)}
            onOpenGift={mode === 'casual' ? () => actions.setModal('gift', true) : undefined}
            onSendApple={mode === 'casual' && state.isViewer ? actions.sendApple : undefined}
            onToggleMic={actions.toggleMic}
            onToggleCamera={actions.toggleCamera}
            onOpenJoinLive={() => actions.setModal('joinLive', true)}
            onOpenLiveRequest={() => {
              if (isCurrentUserHost) {
                actions.setModal('liveRequest', true);
              }
            }}
            onOpenBrowseItems={sellControls.openBrowseItems}
            onOpenSellBrowse={sellControls.openSellBrowse}
            pendingRequestsCount={
              isCurrentUserHost
                ? state.pendingCohostRequestsCount ?? state.pendingCohostRequests?.length ?? 0
                : 0
            }
            onOpenSales={() => {
              if (mode === 'sell') {
                navigation.navigate('Sales');
              }
            }}
          />
        }
        modeContent={
          mode === 'sell' && (
            <SellLiveShell
              menus={state.menus}
              highlightedItem={state.highlightedItem}
              isViewer={state.isViewer}
              inputFocused={state.inputFocused}
              onOpenFoodProduct={sellControls.openFoodProduct}
              onOpenProduct={(productId: string) => {
                if (!productId || !hostIdForCatalog) return;
                navigateToProductDetails(productId, String(hostIdForCatalog));
              }}
            />
          )
        }
        modals={
          <>
            <SharedLiveModals
              channelName={state.channelName}
              shareVisible={state.modals.share}
              endLiveVisible={state.modals.endLive}
              streamEndedVisible={state.modals.streamEnded}
              showFollowPopup={state.showFollowPopup && state.isViewer}
              followed={state.followed}
              hostName={state.host?.userName}
              hostPhoto={state.host?.photo}
              onFollow={handleFollowHost}
              onCloseShare={() => actions.setModal('share', false)}
              onCloseEndLive={() => actions.setModal('endLive', false)}
              onCloseStreamEnded={() => actions.setModal('streamEnded', false)}
              onConfirmEndLive={actions.endLive}
              onConfirmStreamEnded={() => {
                actions.setModal('streamEnded', false);
                actions.leave({ navigateBack: true, emitLeave: false });
              }}
              onCloseFollowPopup={() => actions.setShowFollowPopup(false)}
            />

            {capabilities.cohost ? (
              <CasualLiveModals
                liveRequestVisible={isCurrentUserHost ? state.modals.liveRequest : false}
                joinLiveVisible={state.modals.joinLive}
                requestSentVisible={state.modals.requestSent}
                inviteVisible={state.modals.inviteCohost}
                removeGuestVisible={state.modals.removeGuest}
                removeGuestName={state.removeGuestId?.userName}
                inviterName={state.inviteData?.inviter?.userName}
                inviterPhoto={state.inviteData?.inviter?.photo}
                userPhoto={user?.photo}
                onCloseLiveRequest={() => actions.setModal('liveRequest', false)}
                onCloseJoinLive={() => actions.setModal('joinLive', false)}
                onRequestCohost={cohostControls.requestCohost}
                pendingRequests={isCurrentUserHost ? cohostControls.pendingRequests : []}
                streamViewers={isCurrentUserHost ? cohostControls.streamViewers : []}
                onRefreshPendingRequests={cohostControls.fetchPendingRequests}
                onAcceptCohostRequest={cohostControls.acceptCohostRequest}
                onRejectCohostRequest={cohostControls.rejectCohostRequest}
                onFetchStreamViewers={cohostControls.fetchStreamViewers}
                onInviteViewerAsCohost={cohostControls.inviteViewerAsCohost}
                onCloseRequestSent={() => actions.setModal('requestSent', false)}
                onAcceptInvite={cohostControls.acceptInvite}
                onDeclineInvite={cohostControls.declineInvite}
                onCloseRemoveGuest={() => actions.setModal('removeGuest', false)}
                onConfirmRemoveGuest={() => cohostControls.removeCohost(removeGuestId)}
                giftVisible={state.modals.gift}
                onCloseGift={() => actions.setModal('gift', false)}
                cowrieBalance={user?.cowries ?? 0}
                onSendGift={actions.sendGift}
              />
            ) : null}

            {capabilities.catalog ? (
              <SellLiveModals
                menuID={routeParams?.menuID}
                liveMenus={state.menus}
                channelName={state.channelName}
                liveSellerId={hostIdForCatalog ? String(hostIdForCatalog) : null}
                foodProductVisible={state.modals.foodProduct}
                browseItemsVisible={state.modals.browseItems}
                sellBrowseVisible={state.modals.sellBrowse}
                onCloseFoodProduct={() => actions.setModal('foodProduct', false)}
                onCloseBrowseItems={() => actions.setModal('browseItems', false)}
                onCloseSellBrowse={() => actions.setModal('sellBrowse', false)}
                onAddMenu={sellControls.addMenu}
                onRemoveMenu={sellControls.removeMenu}
                onHighlightMenu={sellControls.highlightMenu}
              />
            ) : null}
          </>
        }
      />

      {state.giftEvent ? (
        <GiftAnimation event={state.giftEvent} onDismiss={actions.clearGiftEvent} />
      ) : null}

      <HostProfileSheet
        visible={isHostProfileSheetVisible}
        profileUserId={hostProfileSheetUserId}
        onClose={() => {
          setIsHostProfileSheetVisible(false);
          setHostProfileSheetUserId(null);
        }}
      />
    </Screen>
  );
};

const UnifiedLiveScreen = (props: any) => {
  const route = useRoute<any>();
  const params: UnifiedLiveParams = route?.params ?? ({} as UnifiedLiveParams);
  const { channelName, streamToken, streamType } = useSelector((state: RootState) => state.goLive);

  const fallbackMode: LiveMode = params?.menuID || streamType === 'sell' ? 'sell' : 'casual';
  const mode: LiveMode = params?.mode ?? fallbackMode;

  return (
    <LiveSessionProvider
      mode={mode}
      isViewer={Boolean(params?.isViewer)}
      source={params?.source}
      channelName={channelName ?? null}
      streamToken={streamToken ?? null}
    >
      <UnifiedLiveScreenContent
        mode={mode}
        navigation={props.navigation}
        routeParams={{ ...params, mode }}
        channelName={channelName}
      />
    </LiveSessionProvider>
  );
};

export default UnifiedLiveScreen;
