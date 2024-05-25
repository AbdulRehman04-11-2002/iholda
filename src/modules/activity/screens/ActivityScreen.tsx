import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';

import CommonActivity from '../components/CommonActivity';
import MultipleUsersActivity from '../components/MultipleUsersActivity';
import PaymentReceivedActivity from '../components/PaymentReceivedActivity';
import SharedMomentActivity from '../components/SharedMomentActivity';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { useEffect, useState } from 'react';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { selectNotification } from '../../../store/notification/notificationSlice';
import { selectUser } from '../../../store/userDataSlice';
import colors from '../../../theme/colors';
import socketService from '../../../services/Socket';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { setOtherUserProfileId } from '../../../store/uiSlice';

const ActivityScreen = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  console.log('🚀 ~ ActivityScreen ~ data:', data);
  const [page, setPage] = useState(1);
  const { user } = useSelector(userSelector);
  const tokenSelector = useSelector(tokensSelector);

  // const notifications = useQuery('getNotifications', Api.getNotifications);
  const navigation: any = useNavigation();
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

  const getNotifications = async (staticPage?: number) => {
    try {
      if (page === null) return;
      setIsLoading(true);
      const response = await fetch(
        Api.baseUrl + `user/notifications?page=${staticPage ? staticPage : page}`,
        {
          method: 'GET', // *GET, POST, PUT, DELETE, etc.
          headers: {
            'Content-Type': 'application/json',
            ...Api._getAuthorization(tokenSelector.token),
          },
        }
      );
      const { data: notifications } = await response.json();
      console.log('🚀 ~ getNotifications ~ notifications:', notifications);
      if (staticPage) setData(notifications?.data ?? []);
      else setData(prev => [...prev, ...(notifications?.data ?? [])]);
      setIsLoading(false);

      // if(page === null || page > 1)

      setPage(notifications?.pagination?.nextPage);
    } catch (error) {}
  };

  const renderFooter = () => (isLoading ? <ActivityIndicator /> : null);

  const isMe = (id: string) => id === user?._id;
  const navigateToUserProfile = (item: any) => {
    const isCurrentUser = isMe(item?._id ?? '');
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(item?._id));
    }
    navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  };

  useEffect(() => {
    if (isFocused) {
      if (page === 1)
        socketService.emit(`getNotificationsCount`, {
          userId: user?._id,
        });
      getNotifications();
    }
  }, [isFocused]);
  // useEffect(() => {
  //   if (isFocused) notifications.refetch();
  // }, [isFocused]);
  return (
    <View className="flex-1 bg-white px-6">
      <Header />
      <Text className={text({ type: 'b32', class: 'mb-10' })}>Activity</Text>
      {!data?.length ? (
        <View
          style={{
            flex: 1,
            backgroundColor: 'white',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: 0.9,
          }}>
          {isLoading ? (
            <ActivityIndicator color={colors.saffron} size={'large'} />
          ) : (
            <Text style={{ fontSize: 16, color: 'black' }}>No Activity found.</Text>
          )}
        </View>
      ) : (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={data}
          keyExtractor={n => n._id}
          refreshControl={
            <RefreshControl onRefresh={() => getNotifications(1)} refreshing={false} />
          }
          renderItem={({ item }) => {
            console.log(item, 'item');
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
                // showFollowBack={item?.sender?.followers?.includes(user?._id)}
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
                    ? getImageLink(item?.post?.media?.[0]?.mediaId)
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
                // showFollowBack={item?.sender?.followers?.includes(user?._id)}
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
              item.type === 'Reference-Accepted' ||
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
            ) : item.type === 'Followed' ? (
              <CommonActivity
                title={item.title}
                time={getTimeDifference(item.createdAt)}
                // showFollowBack
                subTitle={item.body}
                // postThumbnail={'https://i.pravatar.cc/150?img=36'}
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
                // onPress={() => navigation.navigate('SlideVideoView', { videoDetails: item, notification: true })}
                onPress={() => handlePress(item, '664a834855a8b390872fd125')} //TODO: treeId
              />
            ) : item.type === 'tree-test-case' ? ( //TODO: replace with actual item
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
                // onPress={() => handlePress(item, '664a834855a8b390872fd125')} //TODO: treeId
              />
            ) : item.type === 'Friend-Tree' ? ( //TODO: replace with actual item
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
                onPress={() => handlePress(item, item?._id)} //TODO: treeId
              />
            ) : (
              <></>
            );
          }}
          onEndReached={() => {
            if (page !== null)
              socketService.emit(`getNotificationsCount`, {
                userId: user?._id,
              });
            getNotifications(undefined);
          }}
          onEndReachedThreshold={0.6}
          ListFooterComponent={renderFooter}
        />
      )}
      {/* <PaymentReceivedActivity
        price="340Cfa"
        title="Payment received"
        subTitle="From plastic donation"
      /> */}
      {/* 
      <PaymentReceivedActivity
        price="400Cfa"
        title="Payment received"
        subTitle="From plastic donation"
      /> */}
    </View>
  );
};

// const calculateTimeDifference = (createdAt: string, currentTime) => {
//   const timeDifferenceInSeconds = Math.floor((currentTime - createdAt) / 1000);

//   if (timeDifferenceInSeconds < 60) {
//     return `${timeDifferenceInSeconds}s`;
//   } else if (timeDifferenceInSeconds < 3600) {
//     const minutes = Math.floor(timeDifferenceInSeconds / 60);
//     return `${minutes}m`;
//   } else if (timeDifferenceInSeconds < 86400) {
//     const hours = Math.floor(timeDifferenceInSeconds / 3600);
//     return `${hours}h`;
//   } else {
//     const days = Math.floor(timeDifferenceInSeconds / 86400);
//     return `${days}d`;
//   }
// };

export default ActivityScreen;
