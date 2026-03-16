import React, { useCallback, useRef } from 'react';
import { FlatList } from 'react-native';
import { useSelector } from 'react-redux';

import { userSelector } from '../../../store/auth/userSelectors';
import type { RootState } from '../../../store/store';
import type { ReelChatThread, ReelChatUserSummary } from '../../../types/ChatTypes';
import Chat from '../components/Chat';
import ChatEmptyState from '../components/ChatEmptyState';
import { ChatContact } from '../components/ChatContact';

type SlideProps = {
  variant: 'list' | 'thread';
  username?: string;
  reelId?: string;
  isActive?: boolean;
  contentMinHeight?: number;
  scrollEnabled?: boolean;
  onSelectChat?: (threadId: string, user: ReelChatUserSummary) => void;
  onInnerScrollStateChange?: (atTop: boolean) => void;
  onRequestExpandHeader?: () => void;
  onEndReached?: () => void;
};

const TOP_THRESHOLD = 2;
const PULL_THRESHOLD = -8;

export const Slide = ({
  variant,
  username,
  reelId,
  isActive = true,
  contentMinHeight,
  scrollEnabled = true,
  onSelectChat,
  onInnerScrollStateChange,
  onRequestExpandHeader,
  onEndReached,
}: SlideProps) => {
  const { chats } = useSelector((state: RootState) => state.chat);
  const { user } = useSelector(userSelector);
  const dragStartOffsetRef = useRef(0);

  const getContact = useCallback(
    (chat: ReelChatThread): ReelChatUserSummary => {
      if (chat.sender._id === user?._id) {
        return chat.receiver;
      }

      return chat.sender;
    },
    [user?._id]
  );

  const handleInnerScrollBeginDrag = (event: any) => {
    dragStartOffsetRef.current = event.nativeEvent.contentOffset.y;
  };

  const handleInnerScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    onInnerScrollStateChange?.(offsetY <= TOP_THRESHOLD);

    if (scrollEnabled && dragStartOffsetRef.current <= TOP_THRESHOLD && offsetY < PULL_THRESHOLD) {
      onRequestExpandHeader?.();
    }
  };

  if (variant === 'thread') {
    return (
      <Chat
        reelId={reelId}
        userName={username}
        isActive={isActive}
        contentMinHeight={contentMinHeight}
        scrollEnabled={scrollEnabled}
        onInnerScrollStateChange={onInnerScrollStateChange}
        onRequestExpandHeader={onRequestExpandHeader}
      />
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: 'white' }}
      contentContainerStyle={{
        flexGrow: 1,
        minHeight: contentMinHeight,
        padding: 8,
      }}
      data={chats.data}
      keyExtractor={(item, index) => item?._id ?? String(index)}
      renderItem={({ item }) => {
        const contact = getContact(item);

        return (
          <ChatContact
            unreadMessages={item?.unreadMessages}
            time={item?.lastMessageAt ?? item?.chat?.updatedAt ?? item?.chat?.createdAt}
            receiver={contact}
            itemId={item?._id}
            onPress={(threadId, selectedUser) => onSelectChat?.(threadId, selectedUser)}
          />
        );
      }}
      ListEmptyComponent={<ChatEmptyState />}
      scrollEnabled={scrollEnabled}
      onEndReached={scrollEnabled ? onEndReached : undefined}
      onEndReachedThreshold={0.35}
      onScroll={handleInnerScroll}
      onScrollBeginDrag={handleInnerScrollBeginDrag}
      scrollEventThrottle={16}
    />
  );
};
