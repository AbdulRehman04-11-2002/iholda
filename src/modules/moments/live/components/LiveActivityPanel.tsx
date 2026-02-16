import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import Comments from '../../components/Comments';
import CommentsActivity from '../../components/CommentsActivity';
import EmojiButton from '../../components/EmojiButton';

type LiveActivityPanelProps = {
  activities: any[];
  isViewer: boolean;
  emojiEvents: Array<{ emoji: string; userId?: string; at: number }>;
  onSendEmoji: (emoji: string) => void;
  onConsumeEmoji: () => void;
  onReplyComment: (value: any) => void;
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
  activities,
  isViewer,
  emojiEvents,
  onSendEmoji,
  onConsumeEmoji,
  onReplyComment,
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

  return (
    <View>
      <View style={styles.panel}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={['rgba(9,12,18,0.64)', 'rgba(9,12,18,0.38)', 'rgba(9,12,18,0.22)']}
            start={{ x: 0.4, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.panelTint} />
        </View>

        <FlatList
          ref={listRef}
          data={activities}
          contentContainerStyle={styles.listContent}
          keyExtractor={(item: any, index) =>
            `${item?.id ?? item?._id ?? item?.createdAt ?? item?.timestamp ?? 'activity'}-${index}`
          }
          renderItem={({ item }) => {
            if (item?.type === 'comment') {
              return <Comments item={item} commentsReply={onReplyComment} />;
            }

            if (item?.type === 'like' || item?.type === 'buy') {
              return <CommentsActivity item={item} />;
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
        <View
          pointerEvents="none"
          style={styles.topFade}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.82)', 'rgba(0,0,0,0.52)', 'rgba(0,0,0,0)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ flex: 1 }}
          />
        </View>

        <View pointerEvents="none" style={styles.bottomFade}>
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.62)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {isViewer ? emojiControls : emojiReplayRail}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    width: ACTIVITY_PANEL_WIDTH,
    maxHeight: 260,
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  panelTint: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 8,
    paddingHorizontal: 8,
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 34,
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 24,
  },
});
