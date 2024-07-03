import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useIsFocused } from '@react-navigation/native';

interface Props {
  followers: string;
  influence: string;
  metPeople: string;
  onPressMet?: any;
  metsUserId?: string;
  userName?: string;
  description: string;
  otherUser?: boolean;
}

const fetchPosts = async (metsUserId: string) => {
  const response = await fetch(`${Api.baseUrl}post/user/${metsUserId}`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  return data?.data?.result?.posts.filter((post: any) => !post.met);
};

const fetchMoments = async (metsUserId: string) => {
  const response = await fetch(`${Api.baseUrl}met?userId=${metsUserId}`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  return data?.data?.data;
};

const fetchBookmarks = async () => {
  const response = await fetch(`${Api.baseUrl}user/bookmarks`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  return data?.data?.posts;
};

const Profile = ({
  followers = '100k',
  metPeople = '19 people',
  influence = '0',
  metsUserId,
  onPressMet,
  userName,
  description,
  otherUser,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousData, setPreviousData] = useState<any>(null);
  const { user } = useSelector(userSelector);
  const isFocused = useIsFocused();

  const {
    data: posts,
    isLoading: loadingPosts,
    refetch: refetchPosts,
  } = useQuery(['posts', metsUserId], () => fetchPosts(metsUserId), {
    enabled: activeIndex === 0,
    onSuccess: data => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  const {
    data: moments,
    isLoading: loadingMoments,
    refetch: refetchMoments,
  } = useQuery(['moments', metsUserId], () => fetchMoments(metsUserId), {
    enabled: activeIndex === 1,
    onSuccess: data => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  const {
    data: bookmarks,
    isLoading: loadingBookmarks,
    refetch: refetchBookmarks,
  } = useQuery('bookmarks', fetchBookmarks, {
    enabled: activeIndex === 2,
    onSuccess: data => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  useEffect(() => {
    if (isFocused) {
      if (activeIndex === 0) refetchPosts();
      if (activeIndex === 1) refetchMoments();
      if (activeIndex === 2) refetchBookmarks();
    }
  }, [isFocused]);

  useEffect(() => {
    if (activeIndex === 0 && JSON.stringify(posts) !== JSON.stringify(previousData)) {
      refetchPosts();
    } else if (activeIndex === 1 && JSON.stringify(moments) !== JSON.stringify(previousData)) {
      refetchMoments();
    } else if (activeIndex === 2 && JSON.stringify(bookmarks) !== JSON.stringify(previousData)) {
      refetchBookmarks();
    }
  }, [activeIndex]);

  const renderEmptyComponent = () => {
    let message = '';
    switch (activeIndex) {
      case 0:
        message = 'This user has not created any posts.';
        break;
      case 1:
        message = 'This user has not shared any moments.';
        break;
      case 2:
        message = 'This user has no bookmarks.';
        break;
      default:
        message = 'No content available.';
        break;
    }

    if (loadingPosts || loadingMoments || loadingBookmarks) {
      return (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
          <ActivityIndicator size="large" color="black" />
        </View>
      );
    }
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
        <Text>{message}</Text>
      </View>
    );
  };

  const handlePressTabItem = (index: number) => {
    if (index === 2 && otherUser && otherUser?._id !== user?._id) {
      return;
    }
    setActiveIndex(index);
  };

  const data = activeIndex === 0 ? posts : activeIndex === 1 ? moments : bookmarks;

  return (
    <Animated.FlatList
      key={0}
      numColumns={3}
      windowSize={3}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      className={'flex-1 z-40 bg-white'}
      data={data}
      ListHeaderComponent={
        <>
          <ProfileDescriptionAndStats
            userName={userName}
            userId={metsUserId}
            followers={followers}
            influence={influence}
            metPeople={metPeople}
            activeIndex={activeIndex}
            description={description}
          />
          <View className="border-[0.5px] border-black-o-10" />
          <ProfilePostTabs activeIndex={activeIndex} onPressTabItem={handlePressTabItem} />
        </>
      }
      ListEmptyComponent={renderEmptyComponent}
      renderItem={({ item, index }) => (
        <ProfilePostItem
          activeIndex={activeIndex}
          sendData={activeIndex === 0 || activeIndex === 2}
          user={!otherUser ? user : { _id: metsUserId }}
          onPress={onPressMet}
          item={item}
          index={index}
        />
      )}
    />
  );
};

export default Profile;
