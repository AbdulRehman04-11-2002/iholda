import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfileEmptyState from '../components/ProfileEmptyState';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import {
  useBookmarksInfiniteQuery,
  useUserMomentsGroupedInfiniteQuery,
  useUserPostsInfiniteQuery,
  useWishlistInfiniteQuery,
} from '../../../services/profile/profile.query';
import { userSelector } from '../../../store/auth/userSelectors';
import { text } from '../../../theme/text';
import type { WishlistEntry, WishlistResponse } from '../../../types/ProductTypes';
import { getImageLink } from '../../moments/helpers/imageHelpers';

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

const TOP_THRESHOLD = 2;
const PULL_THRESHOLD = -8;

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
  const navigation = useNavigation<any>();
  const dragStartOffsetRef = useRef(0);

  const postsQuery = useUserPostsInfiniteQuery(metsUserId, activeIndex === 0);
  const momentsQuery = useUserMomentsGroupedInfiniteQuery(metsUserId, activeIndex === 1);
  const wishlistQuery = useWishlistInfiniteQuery(metsUserId, activeIndex === 2);
  const bookmarksUserId = otherUser ? metsUserId : user?._id;
  const bookmarksQuery = useBookmarksInfiniteQuery(
    bookmarksUserId,
    activeIndex === 3 && (!otherUser || !!bookmarksUserId)
  );

  useEffect(() => {
    if (!isFocused) return;

    if (activeIndex === 0) postsQuery.refetch();
    if (activeIndex === 1) momentsQuery.refetch();
    if (activeIndex === 2) wishlistQuery.refetch();
    if (activeIndex === 3) bookmarksQuery.refetch();
  }, [activeIndex, bookmarksQuery, isFocused, momentsQuery, postsQuery, wishlistQuery]);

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

  const handleLoadMore = () => {
    if (activeIndex === 0 && postsQuery.hasNextPage) postsQuery.fetchNextPage();
    if (activeIndex === 1 && momentsQuery.hasNextPage) momentsQuery.fetchNextPage();
    if (activeIndex === 2 && wishlistQuery.hasNextPage) wishlistQuery.fetchNextPage();
    if (activeIndex === 3 && bookmarksQuery.hasNextPage) bookmarksQuery.fetchNextPage();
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

  const profilePhotoUri =
    typeof user?.photo === 'string'
      ? /^https?:\/\//i.test(user.photo)
        ? user.photo
        : getImageLink(user.photo)
      : undefined;

  return (
    <FlatList
      key={activeIndex === 2 ? 'single-column' : 'three-columns'}
      numColumns={activeIndex === 2 ? 1 : 3}
      windowSize={3}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      className="flex-1 z-40"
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
          <ProfilePostTabs activeIndex={activeIndex} onPressTabItem={setActiveIndex} />
          {activeIndex === 2 ? (
            <Text
              className={text({ type: 'b16', class: 'px-4 pt-3 pb-2 font-semibold text-gray-500' })}
            >
              {userName ? `@${userName}'s Wish list` : 'Wish list'}
            </Text>
          ) : null}
        </>
      }
      ListEmptyComponent={
        <ProfileEmptyState
          activeIndex={activeIndex}
          isLoading={
            postsQuery.isLoading ||
            momentsQuery.isLoading ||
            wishlistQuery.isLoading ||
            bookmarksQuery.isLoading
          }
          isOtherUserProfile={Boolean(otherUser)}
          userName={userName}
          profilePhotoUri={profilePhotoUri}
          onCreatePost={() => navigation.navigate('MomentsStackNav', { screen: 'PostCamera' })}
          onScanMoment={() => navigation.navigate('MomentsStackNav', { screen: 'MomentsQrScan' })}
          onBrowseProducts={() => navigation.navigate('ShoppingSearch')}
        />
      }
      renderItem={({ item, index }) => (
        <ProfilePostItem
          activeIndex={activeIndex}
          user={!otherUser ? user ?? null : { _id: metsUserId }}
          item={item}
          index={index}
          userName={activeIndex === 2 ? userName : undefined}
          wishlistOwnerProfile={activeIndex === 2 ? otherUser ?? null : null}
        />
      )}
    />
  );
};

export default Profile;
