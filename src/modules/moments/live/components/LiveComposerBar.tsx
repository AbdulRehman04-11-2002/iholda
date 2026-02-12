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

import { LiveMode } from '../domain/types';

type LiveComposerBarProps = {
  mode: LiveMode;
  isViewer: boolean;
  inputText: string;
  inputFocused: boolean;
  isMicEnabled: boolean;
  isCameraEnabled: boolean;
  hasHighlightedItem: boolean;
  onChangeText: (value: string) => void;
  onFocusInput: () => void;
  onBlurInput: () => void;
  onSendComment: () => void;
  onOpenShare: () => void;
  onToggleMic: (enabled: boolean) => void;
  onToggleCamera: (enabled: boolean) => void;
  onOpenJoinLive: () => void;
  onOpenLiveRequest: () => void;
  onOpenBrowseItems: () => void;
  onOpenSellBrowse: () => void;
  onOpenSales: () => void;
  onOpenHighlightedProduct: () => void;
};

export const LiveComposerBar = ({
  mode,
  isViewer,
  inputText,
  inputFocused,
  isMicEnabled,
  isCameraEnabled,
  hasHighlightedItem,
  onChangeText,
  onFocusInput,
  onBlurInput,
  onSendComment,
  onOpenShare,
  onToggleMic,
  onToggleCamera,
  onOpenJoinLive,
  onOpenLiveRequest,
  onOpenBrowseItems,
  onOpenSellBrowse,
  onOpenSales,
  onOpenHighlightedProduct,
}: LiveComposerBarProps) => {
  const isSell = mode === 'sell';
  const showBottomActions = !inputFocused;
  const canOpenHighlightedProduct = isSell && isViewer && hasHighlightedItem;

  return (
    <View style={styles.row}>
      <View style={[styles.leftActions, !showBottomActions && styles.sideHidden]}>
        {showBottomActions ? (
          isSell ? (
            isViewer ? (
              <TouchableOpacity
                onPress={onOpenHighlightedProduct}
                disabled={!canOpenHighlightedProduct}
                style={[
                  styles.verticalIconButton,
                  !canOpenHighlightedProduct && styles.disabledIconButton,
                ]}
              >
                <CommentsBubble width={30} height={30} />
                <Text style={styles.smallLabel}>comment</Text>
              </TouchableOpacity>
            ) : (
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
            )
          ) : (
            <TouchableOpacity
              onPress={isViewer ? onOpenJoinLive : onOpenLiveRequest}
              style={styles.iconOnlyButton}
            >
              <Live />
            </TouchableOpacity>
          )
        ) : null}
      </View>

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
        {inputFocused ? (
          <TouchableOpacity onPress={onSendComment} style={styles.sendButton}>
            <SendIcon />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={[styles.rightActions, !showBottomActions && styles.sideHidden]}>
        {showBottomActions ? (
          <>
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

            <TouchableOpacity
              onPress={onOpenShare}
              style={[styles.iconOnlyButton, styles.spacedRightIcon]}
            >
              <Share />
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftActions: {
    marginRight: 8,
  },
  rightActions: {
    minWidth: 70,
    marginLeft: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  sellHostActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellHostInventory: {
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
  sideHidden: {
    minWidth: 0,
    marginHorizontal: 0,
  },
});
