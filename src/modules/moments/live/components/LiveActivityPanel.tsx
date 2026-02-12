import React from 'react';
import { FlatList, View } from 'react-native';

import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import Comments from '../../components/Comments';
import CommentsActivity from '../../components/CommentsActivity';
import EmojiButton from '../../components/EmojiButton';

type LiveActivityPanelProps = {
  activities: any[];
  isViewer: boolean;
  onReplyComment: (value: any) => void;
};

export const LiveActivityPanel = ({ activities, isViewer, onReplyComment }: LiveActivityPanelProps) => {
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

      {isViewer ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, width: SCREEN_WIDTH * (2 / 3) }}>
          <EmojiButton source={require('../../../../assets/images/love.png')} emoji={'heart_eyes'} />
          <EmojiButton source={require('../../../../assets/images/laugh.png')} emoji={'rofl'} />
          <EmojiButton source={require('../../../../assets/images/fire.png')} emoji={'fire'} />
          <EmojiButton source={require('../../../../assets/images/kiss.png')} emoji={'kiss'} />
          <EmojiButton source={require('../../../../assets/images/sound.png')} emoji={'mute'} />
          <EmojiButton source={require('../../../../assets/images/clap.png')} emoji={'hands_up'} />
          <EmojiButton source={require('../../../../assets/images/heart.png')} emoji={'heart_hands'} />
        </View>
      ) : null}
    </View>
  );
};
