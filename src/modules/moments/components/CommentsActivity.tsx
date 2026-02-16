import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import WhiteHeart from '../../../../assets/svg/WhiteHeart.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const CommentsActivity = ({ item }: any) => {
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
      : 'liked the live';

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          {activityType === 'buy' ? <ShoppingBag /> : <WhiteHeart />}
        </View>
        <View style={styles.content}>
          <View style={styles.textRow}>
            <Text style={[styles.usernameText, isCurrentUser && styles.currentUserText]}>
              {isCurrentUser ? 'You' : activityUser?.userName || 'Someone'}
              {'  '}
              <Text style={styles.actionText}>{actionText}</Text>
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
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(8,10,14,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    justifyContent: 'center',
    marginLeft: 8,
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
  currentUserText: {
    color: '#22c55e',
  },
});
