import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useIsFocused } from '@react-navigation/native';

interface Props {
  followers: string;
  cp: string;
  metPeople: string;
  onPressMet?: any;
  metsUserId?: string;
  userName?: string;
  description: string;
  otherUser?: any;
  onPressProductDetail?: any;
  lastcp?: string
}

const fetchPosts = async ({ pageParam = 1, queryKey }: any) => {
  const metsUserId = queryKey[1];
  console.log(metsUserId, 'metsUserId');
  const response = await fetch(`${Api.baseUrl}post/user/${metsUserId}?page=${pageParam}`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  console.log(data, 'userPostdata');
  const filteredPosts = data?.data?.posts.filter((post: any) => !post.met);
  return {
    data: filteredPosts,
    nextPage: data.data.pagination.hasNextPage ? pageParam + 1 : undefined,
  };
};

const fetchMoments = async ({ pageParam = 1, queryKey }: any) => {
  const metsUserId = queryKey[1];
  const response = await fetch(`${Api.baseUrl}met?userId=${metsUserId}&page=${pageParam}`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  console.log(data, 'momentsData');
  return {
    data: data?.data?.data,
    nextPage: data.data.pagination.hasNextPage ? pageParam + 1 : undefined,
  };
};

const fetchWishlist = async ({ pageParam = 1, queryKey }: any) => {
  const metsUserId = queryKey[1];
  console.log(metsUserId, 'metsUserId');
  const response = await fetch(
    metsUserId 
      ? `${Api.baseUrl}wishlist/?user=${metsUserId}&page=${pageParam}` 
      : `${Api.baseUrl}wishlist/?page=${pageParam}`, 
    {
      method: 'GET',
      headers: { ...Api._getAuthorization() },
    }
  );
  const data = await response.json();
  return {
    data: data.data.wishlists,
    nextPage: data.data.pagination.hasNextPage ? pageParam + 1 : undefined,
  };
};

const fetchBookmarks = async ({ pageParam = 1 }) => {
  const response = await fetch(`${Api.baseUrl}bookmark/?entityType=post&page=${pageParam}`, {
    method: 'GET',
    headers: { ...Api._getAuthorization() },
  });
  const data = await response.json();
  console.log(data, 'bookmarkData');
  return {
    data: data?.data?.bookmark,
    nextPage: data.data.pagination.hasNextPage ? pageParam + 1 : undefined,
  };
};

const Profile = ({
  followers = '100k',
  metPeople = '19 people',
  cp = '0',
  metsUserId,
  onPressMet,
  userName,
  description,
  otherUser,
  onPressProductDetail,
  lastcp
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousData, setPreviousData] = useState<any>(null);
  const { user } = useSelector(userSelector);
  const isFocused = useIsFocused();

  const {
    data: postsData,
    isLoading: loadingPosts,
    fetchNextPage: fetchNextPostsPage,
    hasNextPage: hasNextPostsPage,
    refetch: refetchPosts,
  } = useInfiniteQuery({
    queryKey: ['posts', metsUserId],
    queryFn: fetchPosts,
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled: activeIndex === 0,
    onSuccess: (data: any) => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  const {
    data: momentsData,
    isLoading: loadingMoments,
    fetchNextPage: fetchNextMomentsPage,
    hasNextPage: hasNextMomentsPage,
    refetch: refetchMoments,
  } = useInfiniteQuery({
    queryKey: ['moments', metsUserId],
    queryFn: fetchMoments,
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled: activeIndex === 1,
    onSuccess: (data: any) => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  const {
    data: wishlistData,
    isLoading: loadingWishlist,
    fetchNextPage: fetchNextWishlistPage,
    hasNextPage: hasNextWishlistPage,
    refetch: refetchWishlist,
  } = useInfiniteQuery({
    queryKey: ['wishlist', metsUserId],
    queryFn: fetchWishlist,
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled: activeIndex === 2,
    onSuccess: (data: any) => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  const {
    data: bookmarksData,
    isLoading: loadingBookmarks,
    fetchNextPage: fetchNextBookmarksPage,
    hasNextPage: hasNextBookmarksPage,
    refetch: refetchBookmarks,
  } = useInfiniteQuery({
    queryKey: ['bookmarks'],
    queryFn: fetchBookmarks,
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled: activeIndex === 3,
    onSuccess: (data: any) => {
      if (JSON.stringify(data) !== JSON.stringify(previousData)) {
        setPreviousData(data);
      }
    },
  });

  useEffect(() => {
    if (isFocused) {
      if (activeIndex === 0) refetchPosts();
      if (activeIndex === 1) refetchMoments();
      if (activeIndex === 2) refetchWishlist();
      if (activeIndex === 3) refetchBookmarks();
    }
  }, [isFocused]);

  useEffect(() => {
    if (activeIndex === 0 && JSON.stringify(postsData) !== JSON.stringify(previousData)) {
      refetchPosts();
    } else if (activeIndex === 1 && JSON.stringify(momentsData) !== JSON.stringify(previousData)) {
      refetchMoments();
    } else if (activeIndex === 2 && JSON.stringify(wishlistData) !== JSON.stringify(previousData)) {
      refetchWishlist();
    } else if (activeIndex === 3 && JSON.stringify(bookmarksData) !== JSON.stringify(previousData)) {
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
        message = 'This user has no wishlist.';
        break;
      case 3:
        message = 'This user has no bookmarks.';
        break;
      default:
        message = 'No content available.';
        break;
    }

    if (loadingPosts || loadingMoments || loadingWishlist || loadingBookmarks) {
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
    setActiveIndex(index);
  };

  // Flatten the infinite query data
  const flattenData = (data: any) => {
    if (!data || !data.pages) return [];
    return data.pages.flatMap((page: any) => page.data || []);
  };

  // Get the appropriate data based on active tab
  const displayData = 
    activeIndex === 0 ? flattenData(postsData) : 
    activeIndex === 1 ? flattenData(momentsData) : 
    activeIndex === 2 ? flattenData(wishlistData) : 
    flattenData(bookmarksData);

  // Determine which fetch next page function to use based on active tab
  const handleLoadMore = () => {
    if (activeIndex === 0 && hasNextPostsPage) {
      fetchNextPostsPage();
    } else if (activeIndex === 1 && hasNextMomentsPage) {
      fetchNextMomentsPage();
    } else if (activeIndex === 2 && hasNextWishlistPage) {
      fetchNextWishlistPage();
    } else if (activeIndex === 3 && hasNextBookmarksPage) {
      fetchNextBookmarksPage();
    }
  };

  return (
    <Animated.FlatList
      key={activeIndex === 2 ? 'single-column' : 'three-columns'}
      numColumns={activeIndex === 2 ? 1 : 3}
      windowSize={3}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      className={'flex-1 z-40 bg-white'}
      data={displayData}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <>
          <ProfileDescriptionAndStats
            otherUser={otherUser}
            userName={userName}
            userId={metsUserId}
            followers={followers}
            cp={cp}
            metPeople={metPeople}
            activeIndex={activeIndex}
            description={description}
            lastcp={lastcp}
          />
          <View className="border-[0.5px] border-black-o-10" />
          <ProfilePostTabs activeIndex={activeIndex} onPressTabItem={handlePressTabItem} />
        </>
      }
      ListEmptyComponent={renderEmptyComponent}
      renderItem={({ item, index }) => (
        <ProfilePostItem
          activeIndex={activeIndex}
          sendData={activeIndex === 0 || activeIndex === 3}
          user={!otherUser ? user : { _id: metsUserId }}
          onPress={onPressMet}
          item={item}
          index={index}
          userName={activeIndex === 2 ? userName : undefined}
          onPressProductDetail={onPressProductDetail}
        />
      )}
    />
  );
};

export default Profile;