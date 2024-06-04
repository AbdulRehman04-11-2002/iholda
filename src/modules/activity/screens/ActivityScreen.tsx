import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';

import CommonActivity from '../components/CommonActivity';
import MultipleUsersActivity from '../components/MultipleUsersActivity';
import PaymentReceivedActivity from '../components/PaymentReceivedActivity';
import SharedMomentActivity from '../components/SharedMomentActivity';
import { useInfiniteQuery } from 'react-query';
import Api from '../../../services/Api';
import { useEffect } from 'react';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { selectNotification } from '../../../store/notification/notificationSlice';
import { selectUser } from '../../../store/userDataSlice';
import colors from '../../../theme/colors';
import socketService from '../../../services/Socket';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import FriendTreeActivity from '../components/FriendTreeActivity';

const ActivityScreen = () => {
  const { user } = useSelector(userSelector);
  const tokenSelector = useSelector(tokensSelector);

  const navigation = useNavigation();
  const userData = useSelector(selectUser);
  const isFocused = useIsFocused();
  const dispatch = useDispatch();

  function getTimeDifference(dateString: string) {
    const currentDate = new Date();
    const providedDate = new Date(dateString);

    let timeDifferenceInSeconds = Math.floor(
      (currentDate.getTime() - providedDate.getTime()) / 1000
    );

    if (timeDifferenceInSeconds < 0) {
      timeDifferenceInSeconds = Math.abs(timeDifferenceInSeconds);
    }

    if (timeDifferenceInSeconds < 60) {
      return `${timeDifferenceInSeconds}s`;
    } else if (timeDifferenceInSeconds < 3600) {
      const minutes = Math.floor(timeDifferenceInSeconds / 60);
      return `${minutes}m`;
    } else if (timeDifferenceInSeconds < 86400) {
      const hours = Math.floor(timeDifferenceInSeconds / 3600);
      return `${hours}H`;
    } else if (timeDifferenceInSeconds < 2592000) {
      const days = Math.floor(timeDifferenceInSeconds / 86400);
      return `${days}D`;
    } else if (timeDifferenceInSeconds < 31536000) {
      const months = Math.floor(timeDifferenceInSeconds / 2592000);
      return `${months}M`;
    } else {
      const years = Math.floor(timeDifferenceInSeconds / 31536000);
      return `${years}Y`;
    }
  }

  const fetchNotifications = async ({ pageParam = 1 }) => {
    const response = await fetch(`${Api.baseUrl}user/notifications?page=${pageParam}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...Api._getAuthorization(tokenSelector.token),
      },
    });
    const data = await response.json();
    console.log(data.data, 'data');
    return {
      data: data.data.data,
      nextPage: data.data.pagination?.nextPage ?? null,
    };
  };

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useInfiniteQuery('notifications', fetchNotifications, {
      getNextPageParam: lastPage => lastPage.nextPage ?? false,
    });

  const renderFooter = () => (isFetchingNextPage ? <ActivityIndicator /> : null);

  const isMe = id => id === user?._id;
  const navigateToUserProfile = item => {
    const isCurrentUser = isMe(item?._id ?? '');
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(item?._id));
    }
    navigation.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  };

  const handlePress = (notification: any, treeId?: any) => {
    dispatch(selectNotification(notification));
    if (treeId) {
      navigation.navigate('AcceptReferenceStack', {
        screen: 'ConfirmReference',
        params: { treeId, notification },
      });
    } else if (notification.title === 'Reference check') {
      //TODO UNCOMMENT
      navigation.navigate('AcceptReferenceStack');
    }
  };

  const handleFriendTreePress = item => {
    const userIdToNavigate = isMe(item.sender._id) ? item.receiver._id : item.sender._id;
    navigateToUserProfile({ _id: userIdToNavigate });
  };

  useEffect(() => {
    if (isFocused) {
      socketService.emit('getNotificationsCount', { userId: user?._id });
      refetch();
    }
  }, [isFocused]);

  return (
    <View className="flex-1 bg-white px-6">
      <Header />
      <Text className={text({ type: 'b32', class: 'mb-10' })}>Activity</Text>
      {!data?.pages[0]?.data?.length ? (
        <View
          style={{
            flex: 1,
            backgroundColor: 'white',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: 0.9,
          }}>
          {isLoading ? (
            <ActivityIndicator color={colors.saffron} size="large" />
          ) : (
            <Text style={{ fontSize: 16, color: 'black' }}>No Activity found.</Text>
          )}
        </View>
      ) : (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={data.pages.flatMap(page => page.data)}
          keyExtractor={n => n._id}
          refreshControl={<RefreshControl onRefresh={() => refetch()} refreshing={isLoading} />}
          renderItem={({ item }) => {
            return item.type === 'Met' ? (
              <SharedMomentActivity
                avatars={{
                  user1: getImageLink(item?.met?.users[0]?.user?.photo?.mediaId),
                  user2: getImageLink(item?.met?.users[1]?.user?.photo?.mediaId),
                }}
                onPress={() =>
                  navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })
                }
                momentThumbnail={
                  item.post?.mediaType === 'image' ? getImageLink(item.post?.media[0]?.mediaId) : ''
                }
                title={item.title}
                subTitle={item.body}
                time={getTimeDifference(item.createdAt)}
                onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
              />
            ) : item.type === 'Reference-Check' ? (
              <MultipleUsersActivity
                title={item.title}
                lastUserUsername=""
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                user2Photo={getImageLink(userData?.photo?.mediaId)}
                onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                momentThumbnail={
                  item?.post?.mediaType?.includes('image')
                    ? getImageLink(item?.post?.media?.[0]?.mediaId)
                    : ''
                }
                onPress={() => handlePress(item)}
              />
            ) : item.type === 'Invite' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Shared' ? (
              <CommonActivity
                time={getTimeDifference(item.createdAt)}
                title={item.title}
                subTitle={item.body}
                onPress={() =>
                  navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })
                }
                postThumbnail={
                  item?.post?.mediaType?.includes('image')
                    ? getImageLink(item?.post?.media?.[0]?.mediaId)
                    : ''
                }
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Post-Downloaded' ? (
              <CommonActivity
                time={getTimeDifference(item.createdAt)}
                title={item.title}
                subTitle={item.body}
                onPress={() =>
                  navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })
                }
                postThumbnail={
                  item?.post?.mediaType?.includes('image')
                    ? getImageLink(item?.post?.media[0]?.mediaId)
                    : ''
                }
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Comment-Post' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                onPress={() =>
                  navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })
                }
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Plastic-Deposit' ||
              item.type === 'Verification' ||
              item.type === 'Like-Post' ||
              item.type === 'Amount-Withdrawn' ||
              item.type === 'Reward_CP' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Like-Met' ? (
              <MultipleUsersActivity
                onPress={() => navigation.navigate('SlideVideoView', { videoDetails: item })}
                time={getTimeDifference(item.createdAt)}
                user1Photo={getImageLink(item?.met?.users[0]?.user?.photo?.mediaId)}
                user2Photo={getImageLink(item?.met?.users[1]?.user?.photo?.mediaId)}
                onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
                title={item.title}
                lastUserUsername=""
                subTitle={item.body}
                momentThumbnail={
                  item?.post?.mediaType?.includes('image')
                    ? getImageLink(item?.post?.media?.[0]?.mediaId)
                    : ''
                }
              />
            ) : item.type === 'Friend-Seed' ? (
              <FriendTreeActivity
                title={item.title}
                lastUserUsername=""
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                user2Photo={getImageLink(userData?.photo?.mediaId)}
                onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                extraContainerClass="bg-[#f0f0f0]"
                tree
                onPress={() => handleFriendTreePress(item)}
              />
            ) : item.type === 'Reference-Accepted' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.receiver?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.receiver?._id)}
                onPress={() => navigateToUserProfile(item?.receiver?._id)}
              />
            ) : item.type === 'Followed' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.sender?.photo?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                onPress={() => navigateToUserProfile(item?.sender?._id)}
              />
            ) : item.type === 'Boost-Like' ? (
              <MultipleUsersActivity
                title={item.title}
                lastUserUsername=""
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                user2Photo={getImageLink(userData?.photo?.mediaId)}
                onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                momentThumbnail={
                  item?.post?.mediaType?.includes('image')
                    ? getImageLink(item?.post?.media?.[0]?.mediaId)
                    : ''
                }
                onPress={() =>
                  navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })
                }
              />
            ) : item.type === 'Friend-Tree' ? (
              <FriendTreeActivity
                title={item.title}
                lastUserUsername=""
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                user2Photo={getImageLink(userData?.photo?.mediaId)}
                onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                extraContainerClass="bg-[#ddfbe9]"
                tree
                onPress={() => handlePress(item, item?.tree?._id)}
              />
            ) : item.type === 'New-Restaurant' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                subTitle={item.body}
                avatars={{
                  user1: getImageLink(item?.restaurant?.coverImage?.mediaId),
                  user2: 'https://i.pravatar.cc/150?img=36',
                }}
                onPressAvatar={() =>
                  navigation.navigate('RestaurentDetail', { item: item.restaurant })
                }
                onPress={() => navigation.navigate('RestaurentDetail', { item: item.restaurant })}
              />
            ) : null;
          }}
          onEndReached={() => {
            if (hasNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.6}
          ListFooterComponent={renderFooter}
        />
      )}
    </View>
  );
};

export default ActivityScreen;
