import React from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

import { text } from '../../../theme/text';
import WishlistEmpty from '../../../../assets/svg/WishlistProfileEmpty.svg';

type Props = {
  activeIndex: number;
  isLoading: boolean;
  isOtherUserProfile: boolean;
  userName?: string;
  profilePhotoUri?: string;
  onCreatePost: () => void;
  onScanMoment: () => void;
  onBrowseProducts: () => void;
};

type EmptyCardProps = {
  title: string;
  description: string;
  topSpacing?: number;
  illustration?: React.ReactNode;
  ctaLabel?: string;
  onPressCta?: () => void;
  ctaIcon?: React.ReactNode;
  footerText?: string;
};

const scanIcon = require('../../../../assets/images/scan.png');

const ProfileEmptyCard = ({
  title,
  description,
  topSpacing = 96,
  illustration,
  ctaLabel,
  onPressCta,
  ctaIcon,
  footerText,
}: EmptyCardProps) => (
  <View className="px-4 pb-6">
    <View
      className="bg-[#F4F4F5] rounded-[28px] items-center"
      style={{
        minHeight: 500,
        paddingTop: topSpacing,
        paddingHorizontal: 28,
        paddingBottom: 60,
      }}
    >
      {illustration ? <View className="mb-4">{illustration}</View> : null}
      <Text
        className={text({
          type: 'b16',
          class: 'text-[#1F2C44] text-center font-bold',
        })}
        style={{ fontSize: 24, lineHeight: 34 }}
      >
        {title}
      </Text>
      <Text
        className={text({
          type: 'm14',
          class: 'text-[#667085] text-center mt-4',
        })}
        style={{ fontSize: 16, lineHeight: 28, maxWidth: 340 }}
      >
        {description}
      </Text>

      {ctaLabel ? (
        <View className="flex-1 justify-center w-full items-center">
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPressCta}
            className="bg-[#F58200] rounded-full flex-row items-center justify-center"
            style={{
              width: '78%',
              minHeight: 50,
              paddingHorizontal: 24,
            }}
          >
            {ctaIcon}
            <Text
              className={text({
                type: 'b16',
                class: 'text-white font-semibold ml-4',
              })}
              style={{ fontSize: 18, lineHeight: 30 }}
            >
              {ctaLabel}
            </Text>
          </TouchableOpacity>

          {footerText ? (
            <Text
              className={text({
                type: 'm14',
                class: 'text-[#8E8E93] text-center mt-7',
              })}
              style={{ fontSize: 14, lineHeight: 22, maxWidth: 360 }}
            >
              {footerText}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  </View>
);

const OwnMomentsEmptyState = ({
  profilePhotoUri,
  onScanMoment,
}: {
  profilePhotoUri?: string;
  onScanMoment: () => void;
}) => (
  <View className="px-4 pb-6">
    <View
      className="bg-[#F4F4F5] rounded-[28px] items-center"
      style={{
        minHeight: 500,
        paddingTop: 72,
        paddingHorizontal: 28,
        paddingBottom: 60,
      }}
    >
      <View className="items-center">
        <View className="flex-row self-center">
          {profilePhotoUri ? (
            <Image
              source={{ uri: profilePhotoUri }}
              className="w-20 h-20 rounded-3xl border-4 border-[#707070] -rotate-30"
            />
          ) : (
            <View className="w-20 h-20 rounded-3xl border-4 border-[#707070] -rotate-30 bg-[#C9CDD3]" />
          )}
          <View className="w-20 h-20 rounded-3xl border-4 border-[#707070] rotate-30 -left-5 bg-white justify-center items-center">
            <Text
              className={text({
                type: 'b16',
                class: 'text-[#1F1F1F] font-semibold',
              })}
              style={{ fontSize: 24, lineHeight: 28 }}
            >
              ?
            </Text>
          </View>
        </View>

        <Text
          className={text({
            type: 'm14',
            class: 'text-[#636363] text-center mt-7',
          })}
          style={{ fontSize: 16, lineHeight: 26, maxWidth: 290 }}
        >
          You haven&apos;t shared a moment with any of your friends yet
        </Text>
      </View>

      <View className="flex-1 justify-center w-full items-center">
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onScanMoment}
          className="bg-[#F58200] rounded-full flex-row items-center justify-center"
          style={{
            width: '56%',
            minHeight: 50,
            paddingHorizontal: 24,
          }}
        >
          <Image source={scanIcon} style={{ width: 22, height: 22, tintColor: '#FFFFFF' }} />
          <Text
            className={text({
              type: 'b16',
              class: 'text-white font-semibold ml-3',
            })}
            style={{ fontSize: 18, lineHeight: 24 }}
          >
            scan
          </Text>
        </TouchableOpacity>

        <Text
          className={text({
            type: 'm14',
            class: 'text-[#8E8E93] text-center mt-7',
          })}
          style={{ fontSize: 14, lineHeight: 22, maxWidth: 320 }}
        >
          When you meet a friend physically that you know, you can scan their codes to share a
          moment
        </Text>
      </View>
    </View>
  </View>
);

const ProfileEmptyState = ({
  activeIndex,
  isLoading,
  isOtherUserProfile,
  userName,
  profilePhotoUri,
  onCreatePost,
  onScanMoment,
  onBrowseProducts,
}: Props) => {
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
        <ActivityIndicator size="large" color="black" />
      </View>
    );
  }

  const otherUserHandle = userName ? `@${userName}` : '@user';

  if (isOtherUserProfile) {
    switch (activeIndex) {
      case 0:
        return (
          <ProfileEmptyCard
            title="No posts yet"
            description={`${otherUserHandle} has not made any post to their profile yet`}
            topSpacing={110}
          />
        );
      case 1:
        return (
          <ProfileEmptyCard
            title="No moments yet"
            description={`${otherUserHandle} has not created any moments with their friends yet`}
            topSpacing={110}
          />
        );
      case 2:
        return (
          <ProfileEmptyCard
            title="Wishlist empty"
            description={`${otherUserHandle} has not added any items to their Wishlist yet`}
            topSpacing={110}
          />
        );
      case 3:
        return (
          <ProfileEmptyCard
            title="No post saved yet"
            description={`${otherUserHandle} has not saved any posts publicly yet`}
            topSpacing={110}
          />
        );
      default:
        return null;
    }
  }

  switch (activeIndex) {
    case 0:
      return (
        <ProfileEmptyCard
          title="No posts yet"
          description="Create your first post and start your journey here with real people on iHolda!"
          ctaLabel="Create post"
          onPressCta={onCreatePost}
          ctaIcon={<Feather name="camera" size={34} color="#FFFFFF" />}
          footerText="Tap the button to get started"
        />
      );
    case 1:
      return <OwnMomentsEmptyState profilePhotoUri={profilePhotoUri} onScanMoment={onScanMoment} />;
    case 2:
      return (
        <ProfileEmptyCard
          title="Wish list empty"
          description="Add items to your Wishlist so friends know what you love."
          topSpacing={72}
          illustration={<WishlistEmpty />}
          ctaLabel="Browse products"
          onPressCta={onBrowseProducts}
          ctaIcon={<Feather name="shopping-bag" size={30} color="#FFFFFF" />}
          footerText="Let friends or fans buy & gift you items from your Wishlist. We will process the delivery directly to you the address you set."
        />
      );
    case 3:
      return (
        <ProfileEmptyCard
          title="No Saved posts yet"
          description="All the posts you love and bookmarked will be saved here"
          topSpacing={150}
        />
      );
    default:
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
          <Text>No content available.</Text>
        </View>
      );
  }
};

export default ProfileEmptyState;
