import React, { useEffect, useMemo } from 'react';
import { FlatList, View } from 'react-native';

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

export const LiveActivityPanel = ({
  activities,
  isViewer,
  emojiEvents,
  onSendEmoji,
  onConsumeEmoji,
  onReplyComment,
}: LiveActivityPanelProps) => {
  const latestEmojiEvent = useMemo(
    () => (emojiEvents.length ? emojiEvents[emojiEvents.length - 1] : null),
    [emojiEvents]
  );

  useEffect(() => {
    if (!latestEmojiEvent) return;
    const timer = setTimeout(() => onConsumeEmoji(), 180);
    return () => clearTimeout(timer);
  }, [latestEmojiEvent, onConsumeEmoji]);

  const emojiControls = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        width: SCREEN_WIDTH * (2 / 3),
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
        width: SCREEN_WIDTH * (2 / 3),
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
      <View style={{ width: SCREEN_WIDTH * (2 / 3), maxHeight: 260 }}>
        <FlatList
          data={activities}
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
        />
      </View>

      {isViewer ? emojiControls : emojiReplayRail}
    </View>
  );
};
