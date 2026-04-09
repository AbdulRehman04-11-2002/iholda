import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import WhiteHeart from '../../../../assets/svg/WhiteHeart.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import LikeIcon from '../../../../assets/like.svg';
import AppleIcon from '../../../../assets/livegiftsvgs/Apple.svg';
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
      : activityType === 'apple'
      ? ''
      : 'Liked the Live';
  const isLikeActivity = activityType === 'like';
  const isAppleActivity = activityType === 'apple';
  const profileUserId = activityUser?._id || null;

  const photoUri =
    typeof activityUser?.photo === 'string'
      ? activityUser.photo
      : activityUser?.photo?.mediaId ?? activityUser?.photo?.uri;

  if (isAppleActivity) {
    const displayName = isCurrentUser ? 'You' : activityUser?.userName || 'Someone';
    return (
      <View style={styles.appleWrapper}>
        <View style={styles.applePill}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.appleAvatar} />
          ) : (
            <View style={[styles.appleAvatar, styles.appleAvatarPlaceholder]} />
          )}
          <View style={styles.appleTextBlock}>
            <Text
              onPress={() => profileUserId && onOpenProfile?.(profileUserId)}
              style={styles.appleUserName}
              numberOfLines={1}
            >
              {displayName}
            </Text>
            <Text style={styles.appleSubtext} numberOfLines={1}>
              Sent an apple
            </Text>
          </View>
          <View style={styles.appleIconWrap}>
            <AppleIcon width={26} height={22} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          {activityType === 'buy' ? (
            <ShoppingBag />
          ) : isLikeActivity ? (
            <View style={styles.likeIconBadge}>
              <LikeIcon width={24} height={24} />
            </View>
          ) : (
            <WhiteHeart />
          )}
        </View>
        <View style={[styles.content, isLikeActivity && styles.likeContent]}>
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  content: {
    justifyContent: 'center',
    marginLeft: 6,
  },
  likeContent: {
    marginLeft: 2,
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
  appleWrapper: {
    paddingVertical: 2,
  },
  applePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#3a3a3a',
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 8,
    marginVertical: 2,
    marginHorizontal: 2,
    maxWidth: '100%',
  },
  appleAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#525252',
  },
  appleAvatarPlaceholder: {
    backgroundColor: '#525252',
  },
  appleTextBlock: {
    flexShrink: 1,
    marginLeft: 6,
    marginRight: 2,
    minWidth: 0,
  },
  appleUserName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
    includeFontPadding: false,
  },
  appleSubtext: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '400',
    marginTop: 0,
    lineHeight: 14,
    includeFontPadding: false,
  },
  appleIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
