import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';

const Comments = ({ item, commentsReply, onOpenProfile }: any) => {
  const { user } = useSelector(userSelector);
  const [pinnedComment, setPinnedComment] = useState<any>(null);

  const pinComment = (item: any) => {
    setPinnedComment(item);
  };

  const unpinComment = () => {
    setPinnedComment(null);
  };

  const profileUserId = item?.user?._id || item?.userId || null;
  const isCurrentUser = profileUserId === user?._id;

  return (
    <TouchableOpacity
      onLongPress={() => pinComment(item)}
      activeOpacity={0.85}
      onPress={() => commentsReply(item?.userName)}
    >
      <View style={styles.wrapper}>
        <View style={styles.row}>
          <CustomProfileAvatar
            photo={item?.user?.photo}
            userName={item?.user?.userName || item?.userName}
            size={32}
            redirectToProfile={false}
            onPress={() => {
              if (profileUserId) onOpenProfile?.(profileUserId);
            }}
            extraStyles={styles.avatar}
          />
          <View style={styles.content}>
            <View style={styles.headerRow}>
              <TouchableOpacity
                onPress={() => {
                  if (profileUserId) onOpenProfile?.(profileUserId);
                }}
                disabled={!profileUserId}
              >
                <Text style={[styles.username, isCurrentUser && styles.currentUserText]}>
                  {isCurrentUser ? 'You' : item?.user?.userName || item?.userName || 'Someone'}
                </Text>
              </TouchableOpacity>
              {item?.slogan && (
                <Text style={styles.slogan} numberOfLines={1}>
                  {item?.slogan}
                </Text>
              )}
              {pinnedComment?.user?._id === item?.user?._id && (
                <TouchableOpacity onPress={unpinComment} style={styles.pinBadge}>
                  <Text style={styles.pinText}>Pinned</Text>
                  <Image source={require('../../../../assets/images/cross-circle.png')} />
                </TouchableOpacity>
              )}
            </View>
            {item?.text && (
              <Text style={[styles.commentText, isCurrentUser && styles.currentUserText]}>
                {item.text}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default Comments;

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderColor: 'transparent',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    marginLeft: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  slogan: {
    marginLeft: 8,
    color: '#9ca3af',
    fontSize: 12,
    flexShrink: 1,
  },
  commentText: {
    marginTop: 3,
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
  },
  currentUserText: {
    color: '#22c55e',
  },
  pinBadge: {
    minHeight: 17,
    marginLeft: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  pinText: {
    color: '#000000',
    fontSize: 10,
    marginRight: 4,
  },
});
