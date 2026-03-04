import React, { useState, useEffect, useRef } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import {
  useBookmarksInfiniteQuery,
  useUserMomentsGroupedInfiniteQuery,
  useUserPostsInfiniteQuery,
  useWishlistInfiniteQuery,
} from '../../../services/profile/profile.query';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useIsFocused } from '@react-navigation/native';
import { text } from '../../../theme/text';
import type { WishlistResponse, WishlistEntry } from '../../../types/ProductTypes';

interface Props {
  followers: string;
  cp: string;
  metPeople: string;
  metsUserId?: string;
  userName?: string;
  description: string;
  otherUser?: any;
  lastcp?: string;
  contentMinHeight?: number;
  scrollEnabled?: boolean;
  onInnerScrollStateChange?: (atTop: boolean) => void;
  onRequestExpandHeader?: () => void;
}

const Profile = ({
  followers = '100k',
  metPeople = '19 people',
  cp = '0',
  metsUserId,
  userName,
  description,
  otherUser,
  lastcp,
  contentMinHeight,
  scrollEnabled = true,
  onInnerScrollStateChange,
  onRequestExpandHeader,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { user } = useSelector(userSelector);
  const isFocused = useIsFocused();
  const dragStartOffsetRef = useRef(0);

  const TOP_THRESHOLD = 2;
  const PULL_THRESHOLD = -8;

  const postsQuery = useUserPostsInfiniteQuery(metsUserId, activeIndex === 0);
  const momentsQuery = useUserMomentsGroupedInfiniteQuery(metsUserId, activeIndex === 1);
  const wishlistQuery = useWishlistInfiniteQuery(metsUserId, activeIndex === 2);
  const bookmarksUserId = otherUser ? metsUserId : user?._id;
  const bookmarksQuery = useBookmarksInfiniteQuery(
    bookmarksUserId,
    activeIndex === 3 && (!otherUser || !!bookmarksUserId)
  );

  useEffect(() => {
    if (isFocused) {
      if (activeIndex === 0) postsQuery.refetch();
      if (activeIndex === 1) momentsQuery.refetch();
      if (activeIndex === 2) wishlistQuery.refetch();
      if (activeIndex === 3) bookmarksQuery.refetch();
    }
  }, [isFocused]);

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

    if (
      postsQuery.isLoading ||
      momentsQuery.isLoading ||
      wishlistQuery.isLoading ||
      bookmarksQuery.isLoading
    ) {
      return (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}
        >
          <ActivityIndicator size="large" color="black" />
        </View>
      );
    }
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}
      >
        <Text>{message}</Text>
      </View>
    );
  };

  const handlePressTabItem = (index: number) => {
    setActiveIndex(index);
  };

  const posts = (postsQuery.data?.pages ?? [])
    .flatMap((page: any) => page?.data?.posts ?? [])
    .filter((post: any) => !post?.met);
  const moments = (momentsQuery.data?.pages ?? []).flatMap((page: any) => page?.data?.data ?? []);
  const wishlists: WishlistEntry[] =
    (wishlistQuery.data?.pages as WishlistResponse[] | undefined)?.flatMap(
      page => page?.data?.wishlists ?? []
    ) ?? [];
  const bookmarks = (bookmarksQuery.data?.pages ?? []).flatMap(
    (page: any) => page?.data?.bookmark ?? []
  );

  const displayData =
    activeIndex === 0
      ? posts
      : activeIndex === 1
      ? moments
      : activeIndex === 2
      ? wishlists
      : bookmarks;

  // Determine which fetch next page function to use based on active tab
  const handleLoadMore = () => {
    if (activeIndex === 0 && postsQuery.hasNextPage) {
      postsQuery.fetchNextPage();
    } else if (activeIndex === 1 && momentsQuery.hasNextPage) {
      momentsQuery.fetchNextPage();
    } else if (activeIndex === 2 && wishlistQuery.hasNextPage) {
      wishlistQuery.fetchNextPage();
    } else if (activeIndex === 3 && bookmarksQuery.hasNextPage) {
      bookmarksQuery.fetchNextPage();
    }
  };

  const handleInnerScrollBeginDrag = (event: any) => {
    dragStartOffsetRef.current = event.nativeEvent.contentOffset.y;
  };

  const handleInnerScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    onInnerScrollStateChange?.(offsetY <= TOP_THRESHOLD);

    if (scrollEnabled && dragStartOffsetRef.current <= TOP_THRESHOLD && offsetY < PULL_THRESHOLD) {
      onRequestExpandHeader?.();
    }
  };

  return (
    <FlatList
      key={activeIndex === 2 ? 'single-column' : 'three-columns'}
      numColumns={activeIndex === 2 ? 1 : 3}
      windowSize={3}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      className={'flex-1 z-40 bg-white'}
      contentContainerStyle={{
        flexGrow: 1,
        minHeight: contentMinHeight,
      }}
      scrollEnabled={scrollEnabled}
      onScroll={handleInnerScroll}
      onScrollBeginDrag={handleInnerScrollBeginDrag}
      scrollEventThrottle={16}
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
          {activeIndex === 2 ? (
            <Text
              className={text({ type: 'b16', class: 'px-4 pt-3 pb-2 font-semibold text-gray-500' })}
            >
              {userName ? `@${userName}'s Wish list` : 'Wish list'}
            </Text>
          ) : null}
        </>
      }
      ListEmptyComponent={renderEmptyComponent}
      renderItem={({ item, index }) => (
        <ProfilePostItem
          activeIndex={activeIndex}
          user={!otherUser ? user ?? null : { _id: metsUserId }}
          item={item}
          index={index}
          userName={activeIndex === 2 ? userName : undefined}
        />
      )}
    />
  );
};

export default Profile;
