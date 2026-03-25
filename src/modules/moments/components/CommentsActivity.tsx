import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import WhiteHeart from '../../../../assets/svg/WhiteHeart.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import LikeIcon from '../../../../assets/like.svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const CommentsActivity = ({ item, onOpenProfile }: any) => {
  const { user } = useSelector(userSelector);
  const activityType = item?.type;
  const activityUser =
    item?.user && typeof item.user === 'object'
      ? item.user
      : {
          _id: item?.userId,
          userName:
            typeof item?.user === 'string'
              ? item.user
              : item?.userName || item?.buyerName || 'Someone',
        };

  const isCurrentUser = Boolean(activityUser?._id && user?._id && activityUser?._id === user?._id);
  const actionText =
    activityType === 'buy'
      ? isCurrentUser
        ? 'bought an order'
        : 'has bought an order'
      : 'Liked the Live';
  const isLikeActivity = activityType === 'like';
  const profileUserId = activityUser?._id || null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          {activityType === 'buy' ? (
            <ShoppingBag />
          ) : isLikeActivity ? (
            <View style={styles.likeIconBadge}>
              <LikeIcon width={32} height={32} />
            </View>
          ) : (
            <WhiteHeart />
          )}
        </View>
        <View style={styles.content}>
          <View style={styles.textRow}>
            <Text style={[styles.usernameText, isCurrentUser && styles.currentUserText]}>
              <Text
                onPress={() => {
                  if (profileUserId) onOpenProfile?.(profileUserId);
                }}
              >
                {isCurrentUser ? 'You' : activityUser?.userName || 'Someone'}
              </Text>
              {'  '}
              <Text style={isLikeActivity ? styles.likeActionText : styles.actionText}>{actionText}</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CommentsActivity;

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderColor: 'transparent',
  },
  iconWrap: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  content: {
    justifyContent: 'center',
    marginLeft: 6,
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usernameText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  actionText: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '400',
  },
  likeActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '400',
  },
  currentUserText: {
    color: '#FFFFFF',
  },
});
