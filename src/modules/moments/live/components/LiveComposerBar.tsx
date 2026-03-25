import React from 'react';
import { Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { CommentsBubble, ShopIcon } from '../../../../../assets';
import Inventory from '../../../../../assets/svg/Inventory.svg';
import Live from '../../../../../assets/svg/Video.svg';
import VideoOff from '../../../../../assets/svg/VideoLive.svg';
import MicOff from '../../../../../assets/svg/Mic.svg';
import Sales from '../../../../../assets/svg/Sales.svg';
import SendIcon from '../../../../../assets/svg/sendIcon.svg';
import Share from '../../../../../assets/svg/Share.svg';
import Gift from '../../../../../assets/svg/Gift.svg';
import Apple from '../../../../../assets/livegiftsvgs/Apple.svg';

import { LiveMode } from '../domain/types';

type LiveComposerBarProps = {
  mode: LiveMode;
  isViewer: boolean;
  canManageCohostRequests?: boolean;
  inputText: string;
  isMicEnabled: boolean;
  isCameraEnabled: boolean;
  commentsVisible: boolean;
  onChangeText: (value: string) => void;
  onFocusInput: () => void;
  onBlurInput: () => void;
  onSendComment: () => void;
  onToggleCommentsVisibility: () => void;
  onOpenShare: () => void;
  onToggleMic: (enabled: boolean) => void;
  onToggleCamera: (enabled: boolean) => void;
  onOpenJoinLive: () => void;
  onOpenLiveRequest: () => void;
  onOpenBrowseItems: () => void;
  onOpenSellBrowse: () => void;
  onOpenSales: () => void;
  pendingRequestsCount?: number;
  onOpenGift?: () => void;
  onSendApple?: () => void;
};

export const LiveComposerBar = ({
  mode,
  isViewer,
  canManageCohostRequests = false,
  inputText,
  isMicEnabled,
  isCameraEnabled,
  commentsVisible,
  onChangeText,
  onFocusInput,
  onBlurInput,
  onSendComment,
  onToggleCommentsVisibility,
  onOpenShare,
  onToggleMic,
  onToggleCamera,
  onOpenJoinLive,
  onOpenLiveRequest,
  onOpenBrowseItems,
  onOpenSellBrowse,
  onOpenSales,
  pendingRequestsCount = 0,
  onOpenGift,
  onSendApple,
}: LiveComposerBarProps) => {
  const isSell = mode === 'sell';
  const hasPrimaryLeftAction = isSell ? !isViewer : isViewer || canManageCohostRequests;

  return (
    <View style={styles.container}>
      <View style={styles.commentRow}>
        <View style={styles.inputWrapper}>
          <TextInput
            value={inputText}
            onChangeText={onChangeText}
            onFocus={onFocusInput}
            onBlur={onBlurInput}
            onSubmitEditing={() => {
              onSendComment();
              Keyboard.dismiss();
            }}
            returnKeyType="done"
            placeholder="Write comment"
            placeholderTextColor="gray"
            style={styles.input}
          />
          <TouchableOpacity
            onPress={onSendComment}
            style={styles.sendButton}
            disabled={!inputText.trim()}
            activeOpacity={0.7}
          >
            <SendIcon />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.leftActions}>
          <View style={styles.leftActionGroup}>
            {isSell && !isViewer ? (
              <View style={styles.sellHostActions}>
                <TouchableOpacity onPress={onOpenSales} style={styles.verticalIconButton}>
                  <Sales />
                  <Text style={styles.smallLabel}>Sales</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onOpenSellBrowse}
                  style={[styles.verticalIconButton, styles.sellHostInventory]}
                >
                  <Inventory />
                  <Text style={styles.smallLabel}>Inventory</Text>
                </TouchableOpacity>
              </View>
            ) : !isSell && (isViewer || canManageCohostRequests) ? (
              <TouchableOpacity
                onPress={isViewer ? onOpenJoinLive : onOpenLiveRequest}
                style={styles.iconOnlyButton}
              >
                <View style={styles.liveRequestIconWrap}>
                  <Live />
                  {!isViewer && pendingRequestsCount > 0 ? (
                    <View style={styles.liveRequestCountOverlay}>
                      <Text style={styles.liveRequestCountText}>
                        {pendingRequestsCount > 99 ? '99+' : pendingRequestsCount}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={onToggleCommentsVisibility}
              style={[
                styles.verticalIconButton,
                hasPrimaryLeftAction ? styles.leftCommentsSpacing : undefined,
              ]}
            >
              <View style={{ opacity: commentsVisible ? 1 : 0.45 }}>
                <Ionicons name="chatbubble-ellipses-outline" size={30} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actionsSpacer} />

        <View style={styles.rightActions}>
          {isSell && isViewer ? (
            <TouchableOpacity onPress={onOpenBrowseItems} style={styles.iconOnlyButton}>
              <ShopIcon width={30} height={30} />
            </TouchableOpacity>
          ) : null}

          {!isViewer ? (
            <>
              <TouchableOpacity
                onPress={() => onToggleCamera(!isCameraEnabled)}
                style={[styles.iconOnlyButton, styles.spacedRightIcon]}
              >
                {isCameraEnabled ? (
                  <FontAwesome name="video-camera" color="#FFFFFF" size={32} />
                ) : (
                  <VideoOff />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onToggleMic(!isMicEnabled)}
                style={[styles.iconOnlyButton, styles.spacedRightIcon]}
              >
                {isMicEnabled ? (
                  <Ionicons name="mic-circle-outline" color="#FFFFFF" size={35} />
                ) : (
                  <MicOff />
                )}
              </TouchableOpacity>
            </>
          ) : null}

          {!isSell && isViewer && onOpenGift ? (
            <>
              {onSendApple ? (
                <TouchableOpacity
                  onPress={onSendApple}
                  style={[styles.iconOnlyButton, styles.spacedRightIcon, styles.appleBadge]}
                >
                  <Apple width={32} height={32} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onOpenGift}
                style={[styles.iconOnlyButton, styles.spacedRightIcon]}
              >
                <Gift width={30} height={30} />
              </TouchableOpacity>
            </>
          ) : null}

          <TouchableOpacity
            onPress={onOpenShare}
            style={[styles.iconOnlyButton, styles.spacedRightIcon]}
          >
            <Share />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  commentRow: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftActions: {
    marginRight: 8,
    alignItems: 'flex-start',
  },
  actionsSpacer: {
    flex: 1,
  },
  rightActions: {
    minWidth: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  sellHostActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellHostInventory: {
    marginLeft: 10,
  },
  leftCommentsSpacing: {
    marginLeft: 10,
  },
  inputWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  input: {
    color: '#C9CEDA',
    borderWidth: 1,
    borderColor: '#22c55e',
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#000000',
  },
  sendButton: {
    position: 'absolute',
    right: 16,
    height: '100%',
    justifyContent: 'center',
  },
  iconOnlyButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacedRightIcon: {
    marginLeft: 8,
  },
  verticalIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: -0.4,
  },
  disabledIconButton: {
    opacity: 0.45,
  },
  appleBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
  },
  liveRequestIconWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveRequestCountOverlay: {
    position: 'absolute',
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveRequestCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
