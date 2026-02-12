import React from 'react';
import {
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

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

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {isViewer ? (
          <TouchableOpacity
            onPress={isSell ? onOpenHighlightedProduct : onOpenJoinLive}
            style={{
              backgroundColor: 'rgba(255,255,255,0.15)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
              {isSell ? (hasHighlightedItem ? 'Buy' : 'No Item') : 'Join'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={isSell ? onOpenSellBrowse : onOpenLiveRequest}
            style={{
              backgroundColor: 'rgba(255,255,255,0.15)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
              {isSell ? 'Inventory' : 'Requests'}
            </Text>
          </TouchableOpacity>
        )}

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
          placeholderTextColor="#9CA3AF"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: '#22c55e',
            borderRadius: 999,
            color: '#FFFFFF',
            paddingHorizontal: 14,
            paddingVertical: 11,
            backgroundColor: 'rgba(0,0,0,0.35)',
          }}
        />

        {inputFocused ? (
          <TouchableOpacity
            onPress={onSendComment}
            style={{
              backgroundColor: '#16a34a',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 11 }}>Send</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {!inputFocused ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!isViewer ? (
              <TouchableOpacity
                onPress={() => onOpenSales()}
                style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 }}
              >
                <Text style={{ color: '#fff', fontSize: 11 }}>{isSell ? 'Sales' : 'Host'}</Text>
              </TouchableOpacity>
            ) : null}

            {isSell ? (
              <TouchableOpacity
                onPress={onOpenBrowseItems}
                style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 }}
              >
                <Text style={{ color: '#fff', fontSize: 11 }}>Shop</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!isViewer ? (
              <>
                <TouchableOpacity
                  onPress={() => onToggleCamera(!isCameraEnabled)}
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 }}
                >
                  <Text style={{ color: '#fff', fontSize: 11 }}>{isCameraEnabled ? 'Cam On' : 'Cam Off'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onToggleMic(!isMicEnabled)}
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 }}
                >
                  <Text style={{ color: '#fff', fontSize: 11 }}>{isMicEnabled ? 'Mic On' : 'Mic Off'}</Text>
                </TouchableOpacity>
              </>
            ) : null}

            <TouchableOpacity
              onPress={onOpenShare}
              style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 }}
            >
              <Text style={{ color: '#fff', fontSize: 11 }}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </View>
  );
};
