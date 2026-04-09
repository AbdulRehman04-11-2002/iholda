import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
} from 'react-native';

import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import Comments from '../../components/Comments';
import CommentsActivity from '../../components/CommentsActivity';
import EmojiButton from '../../components/EmojiButton';
import { LiveMode } from '../domain/types';

type LiveActivityPanelProps = {
  mode: LiveMode;
  activities: any[];
  isViewer: boolean;
  emojiEvents: Array<{ emoji: string; userId?: string; at: number }>;
  onSendEmoji: (emoji: string) => void;
  onConsumeEmoji: () => void;
  onReplyComment: (value: any) => void;
  onOpenUserProfile: (userId: string) => void;
};

const emojiButtons = [
  { source: require('../../../../../assets/images/love.png'), emoji: 'heart_eyes' },
  { source: require('../../../../../assets/images/laugh.png'), emoji: 'rofl' },
  { source: require('../../../../../assets/images/fire.png'), emoji: 'fire' },
  { source: require('../../../../../assets/images/kiss.png'), emoji: 'kiss' },
  { source: require('../../../../../assets/images/sound.png'), emoji: 'mute' },
  { source: require('../../../../../assets/images/clap.png'), emoji: 'hands_up' },
  { source: require('../../../../../assets/images/heart.png'), emoji: 'heart_hands' },
];
const ACTIVITY_PANEL_WIDTH = SCREEN_WIDTH * (2 / 3);

export const LiveActivityPanel = ({
  mode,
  activities,
  isViewer,
  emojiEvents,
  onSendEmoji,
  onConsumeEmoji,
  onReplyComment,
  onOpenUserProfile,
}: LiveActivityPanelProps) => {
  const listRef = useRef<FlatList<any> | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const previousActivityCountRef = useRef(activities.length);

  const scrollToBottom = useCallback((animated: boolean) => {
    listRef.current?.scrollToEnd({ animated });
  }, []);

  const latestEmojiEvent = useMemo(
    () => (emojiEvents.length ? emojiEvents[emojiEvents.length - 1] : null),
    [emojiEvents]
  );

  useEffect(() => {
    if (!latestEmojiEvent) return;
    const timer = setTimeout(() => onConsumeEmoji(), 180);
    return () => clearTimeout(timer);
  }, [latestEmojiEvent, onConsumeEmoji]);

  useEffect(() => {
    const previousCount = previousActivityCountRef.current;
    const nextCount = activities.length;
    if (nextCount > previousCount && shouldAutoScrollRef.current) {
      requestAnimationFrame(() => scrollToBottom(previousCount > 0));
    }

    previousActivityCountRef.current = nextCount;
  }, [activities.length, scrollToBottom]);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const distanceFromBottom = contentSize.height - (layoutMeasurement.height + contentOffset.y);
    shouldAutoScrollRef.current = distanceFromBottom <= 24;
  }, []);

  const emojiControls = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        width: ACTIVITY_PANEL_WIDTH,
        paddingLeft: 6,
      }}
    >
      {emojiButtons.map(item => (
        <EmojiButton
          key={item.emoji}
          source={item.source}
          emoji={item.emoji}
          replayKey={latestEmojiEvent?.emoji === item.emoji ? latestEmojiEvent.at : null}
          onSendEmoji={onSendEmoji}
        />
      ))}
    </View>
  );

  const emojiReplayRail = (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: ACTIVITY_PANEL_WIDTH,
        paddingLeft: 6,
      }}
    >
      {emojiButtons.map(item => (
        <EmojiButton
          key={`replay-${item.emoji}`}
          source={item.source}
          emoji={item.emoji}
          replayKey={latestEmojiEvent?.emoji === item.emoji ? latestEmojiEvent.at : null}
          showButton={false}
        />
      ))}
    </View>
  );

  const showEmoji = mode === 'casual';

  return (
    <View pointerEvents="box-none">
      <View style={styles.panel}>
        <FlatList
          ref={listRef}
          data={activities}
          contentContainerStyle={styles.listContent}
          keyExtractor={(item: any, index) =>
            `${item?.id ?? item?._id ?? item?.createdAt ?? item?.timestamp ?? 'activity'}-${index}`
          }
          renderItem={({ item }) => {
            if (item?.type === 'comment') {
              return (
                <Comments item={item} commentsReply={onReplyComment} onOpenProfile={onOpenUserProfile} />
              );
            }

            if (item?.type === 'like' || item?.type === 'buy' || item?.type === 'apple') {
              return <CommentsActivity item={item} onOpenProfile={onOpenUserProfile} />;
            }

            return null;
          }}
          showsVerticalScrollIndicator={false}
          maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={() => {
            if (shouldAutoScrollRef.current) {
              scrollToBottom(false);
            }
          }}
        />
      </View>

      {showEmoji ? (isViewer ? emojiControls : emojiReplayRail) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    width: ACTIVITY_PANEL_WIDTH,
    maxHeight: 260,
    position: 'relative',
    backgroundColor: 'transparent',
    marginLeft: -8,
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
});
