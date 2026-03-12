import React from 'react';
import { Image, Text, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import navigation hook
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { User } from '../../../types/AuthTypes';
import Favourite from '../../../../assets/svg/Favourite';
import { toast } from 'sonner-native';
import MoneyText from '../../../components/price/MoneyText';

type Props = {
  index: number;
  activeIndex: number;
  item: any;
  user: User | null;
  userName?: string;
  wishlistOwnerProfile?: User | null;
};

type WishlistOwner = {
  _id: string;
  userName: string;
  photo?: string | { mediaId: string; mediaType?: string } | null;
};

const ProfilePostItem = ({ user, item, activeIndex, userName, wishlistOwnerProfile }: Props) => {
  const navigation = useNavigation(); // Use navigation hook
  console.log('Rendering ProfilePostItem with item:', item, 'and activeIndex:', activeIndex);
  const firstImageValue = (imageField: any): string | undefined => {
    if (!imageField) return undefined;
    if (typeof imageField === 'string') return imageField;
    if (Array.isArray(imageField) && imageField.length > 0) {
      const first = imageField[0];
      if (typeof first === 'string') return first;
      if (first && typeof first === 'object' && typeof first.mediaId === 'string')
        return first.mediaId;
    }
    if (typeof imageField === 'object' && typeof imageField.mediaId === 'string')
      return imageField.mediaId;
    return undefined;
  };

  const resolveImageUri = (value?: string) => {
    if (!value) return getImageLink();
    // If it's already a URL, use it directly. Otherwise treat it as a Cloudflare image id.
    if (/^https?:\/\//i.test(value)) return value;
    return getImageLink(value);
  };

  // Handle product detail navigation for wishlist
  const handleProductDetailNavigation = (data: any) => {
    console.log(userName, 'userName');
    navigation.navigate('ProductDetailScreen', {
      item: data,
      initialVariant: data.variant,
      Wishlist: data.Wishlist,
      wishlistOwner: data.wishlistOwner,
    });
  };

  // Wishlist specific rendering
  if (activeIndex === 2) {
    // API shape varies: `item.product` is often a variant with `.product` as the product entity.
    const productVariant = item?.product;
    const productDetails = productVariant?.product || item?.product;

    const imageCandidate =
      firstImageValue(productVariant?.image) ??
      firstImageValue(productDetails?.image) ??
      firstImageValue(productVariant?.product?.image);

    const productName = productDetails?.name || productVariant?.product?.name || 'Wishlist Item';
    const rawProductPrice = productVariant?.price ?? item?.product?.price;

    return (
      <View
        className="shadow-sm"
        style={[
          {
            height: width / 2,
            width: width,
            paddingHorizontal: 4,
            marginBottom: 10,
          },
        ]}
      >
        <View
          className="flex-row  bg-white rounded-lg shadow-sm"
          style={{
            height: '100%',
            padding: 10,
          }}
        >
          <View
            className="mr-4"
            style={{
              width: width / 2.5,
              height: '100%',
            }}
          >
            <Image
              className="h-full w-full rounded-lg"
              source={{
                uri: resolveImageUri(imageCandidate),
              }}
              resizeMode="cover"
            />
          </View>
          <View className="flex-1 mt-[7%]">
            <Text numberOfLines={2} className={text({ type: 'b16', class: 'font-semibold mb-2' })}>
              {productName}
            </Text>
            <Text className={text({ type: 'b14', class: 'text-gray-600 mb-2' })}>
              Price:{' '}
              {typeof rawProductPrice === 'number' ? (
                <MoneyText
                  amount={rawProductPrice}
                  sourceCurrency="USD"
                  className={text({ type: 'b14', class: 'text-gray-600 mb-2' })}
                />
              ) : (
                'N/A'
              )}
            </Text>
            <View className="flex-1 mb-4">
              <View className="flex-row justify-between items-center mt-auto">
                <View className="px-2 bg-[#FF04F2] rounded-full py-1.5">
                  <Favourite height={18} width={18} />
                </View>
                <TouchableOpacity
                  onPress={() => {
                    console.log('Wishlist Item Pressed:', item);

                    const productVariant = item?.product;
                    const productDetails = productVariant?.product;
                    const wishlistOwnerId =
                      typeof item?.user === 'string'
                        ? item.user
                        : item?.user?._id ?? wishlistOwnerProfile?._id;
                    const wishlistOwner: WishlistOwner | undefined =
                      wishlistOwnerId && userName
                        ? {
                            _id: wishlistOwnerId,
                            userName,
                            photo: wishlistOwnerProfile?.photo ?? null,
                          }
                        : undefined;

                    console.log('Product Variant:', productVariant);
                    console.log('Product Details:', productDetails);

                    if (!productDetails || !productVariant) {
                      toast.error('Unable to load product details');
                      return;
                    }

                    handleProductDetailNavigation({
                      _id: productDetails?._id,
                      name: productDetails?.name,
                      description: productDetails?.description,
                      shop: productDetails?.shop,
                      variant: {
                        _id: productVariant?._id,
                        color: productVariant?.color,
                        size: productVariant?.size,
                        price: productVariant?.price,
                        stock: productVariant?.stock,
                      },
                      Wishlist: userName ? true : false,
                      wishlistOwner,
                    });
                  }}
                  className="px-4 "
                >
                  <Text className={text({ type: 'b12', class: 'text-black font-bold' })}>View</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // For Bookmarks (activeIndex === 3)
  if (activeIndex === 3) {
    // Get entityDetails which contains the post and user data
    const entityDetails = item?.entityDetails || {};
    const bookmarkMedia = entityDetails?.media || [];
    const thumbnail = entityDetails?.thumbnail?.mediaId || null;

    // Get user from entityDetails
    const postUser = entityDetails?.user || {};

    return (
      <TouchableOpacity
        onPress={() => {
          // Navigate to FeedDetailView for bookmarks
          navigation.navigate('FeedDetailView', {
            postId: entityDetails?._id ?? entityDetails?.post?._id,
          });
        }}
        style={[
          {
            height: width / 2.4,
            width: width / 3,
            marginRight: 2,
            marginBottom: 2,
            overflow: 'hidden',
          },
        ]}
      >
        {!bookmarkMedia || !bookmarkMedia[0] ? (
          <View className="h-full w-full bg-gray-300" />
        ) : bookmarkMedia[0]?.mediaType?.includes('image') ? (
          <Image
            className="h-full w-full"
            source={{
              uri: bookmarkMedia[0]?.mediaId,
            }}
          />
        ) : (
          <Image
            className="h-full w-full"
            source={{
              uri: thumbnail,
            }}
          />
        )}

        {/* User info at bottom of bookmark item */}
        <View className="absolute z-20 bottom-0 left-0 pl-2 py-2 w-full flex-row overflow-hidden items-center bg-black-o-20">
          <View className="flex-row items-center">
            <View className="rounded-full border-2 border-saffron mr-2">
              <View className="rounded-full border-2 border-white">
                <Image
                  source={{
                    uri: postUser?.photo || '',
                  }}
                  className="rounded-full h-6 w-6"
                />
              </View>
            </View>
          </View>
          <Text numberOfLines={1} className={text({ type: 'b10', class: 'w-1/2 text-white' })}>
            {postUser?.userName || 'User'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }
  const met = item?.post?.met ?? item?.met;
  const groupedPosts = Array.isArray(item?.posts) ? item.posts : [];
  const groupedPrimary = groupedPosts[0];
  const groupedPrimaryPost = groupedPrimary?.post;
  const metCount = groupedPosts.length
    ? item?.totalMets ?? groupedPrimary?.metCount ?? 0
    : item?.metCount
    ? item?.metCount
    : item?.met?.metCount;
  const isMet = item?.met?._id;
  const metUsers = isMet ? met?.users.map((el: any) => ({ user: el })) : [];

  const rawUsers = isMet
    ? metUsers
    : item?.users
    ? item?.users
    : [{ user: item?.user || item?.entityDetails?.user }];

  const normalizeUserEntry = (entry: any) => {
    if (!entry) return null;
    if (entry.user) return entry;
    if (typeof entry === 'string') return { user: { _id: entry } };
    return { user: entry };
  };

  const users = groupedPosts.length
    ? (Array.isArray(item?.users) ? item.users : []).map((u: any) => ({ user: u }))
    : Array.isArray(rawUsers)
    ? rawUsers.map(normalizeUserEntry).filter(Boolean)
    : [normalizeUserEntry(rawUsers)].filter(Boolean);

  const otherUser =
    users.find((e: any) => e?.user?._id && e?.user?._id !== user?._id) ??
    users.find((e: any) => e?.user?._id !== user?._id) ??
    users[0];

  const media =
    groupedPosts.length && groupedPrimaryPost
      ? groupedPrimaryPost?.media
      : item?.entityDetails?.media ?? item?.media;
  const thumbnail = groupedPosts.length
    ? groupedPrimaryPost?.thumbnail?.mediaId ?? groupedPrimaryPost?.thumbnail
    : item?.thumbnail?.mediaId || item?.entityDetails?.thumbnail?.mediaId;

  // Handle navigation for moments tab
  const handleNavigation = () => {
    if (activeIndex === 0) {
      const targetPostId = item?._id;
      if (targetPostId) navigation.navigate('FeedDetailView', { postId: targetPostId });
      return;
    }
    if (activeIndex === 1) {
      const targetPostId = groupedPosts.length ? groupedPrimaryPost?._id : item?.post?._id;
      if (targetPostId) navigation.navigate('MomentDetailView', { postId: targetPostId });
    }
  };

  return (
    <TouchableOpacity
      onPress={handleNavigation}
      style={[
        {
          height: width / 2.4,
          width: width / 3,
          marginRight: 2,
          marginBottom: 2,
          overflow: 'hidden',
        },
      ]}
    >
      {!media || !media[0] ? (
        <View className="h-full w-full bg-gray-300" />
      ) : media[0]?.mediaType?.includes('image') ? (
        <Image
          className="h-full w-full"
          source={{
            uri: media[0]?.mediaId,
          }}
        />
      ) : (
        <Image
          className="h-full w-full"
          source={{
            uri: thumbnail,
          }}
        />
      )}
      {metCount ? (
        <View className="absolute z-20 right-4 top-2 items-center justify-center">
          <Text
            style={{
              fontSize: 26,
              color: 'white',
              fontWeight: '800',
            }}
          >
            {metCount}
          </Text>
          <Text
            style={{ fontWeight: '700' }}
            className={text({ type: 'b12', class: 'text-white text-center' })}
          >
            Moments
          </Text>
        </View>
      ) : null}
      {activeIndex !== 0 && activeIndex !== 3 ? (
        <View className="absolute z-20 bottom-0 right-0 pl-2 py-2 w-full flex-row overflow-hidden items-center justify-end mr-2">
          <View className="flex-row">
            <View className="rounded-full border-[1px] border-white mr-1">
              <Image
                source={{
                  uri: otherUser?.user?.photo ?? '',
                }}
                className="rounded-full h-6 w-6 "
              />
            </View>
          </View>
          <Text
            numberOfLines={1}
            className={text({ type: 'b10', class: 'text-white ' })}
            style={{ fontWeight: '700' }}
          >
            with {otherUser?.user?.userName ?? 'User'}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

export default ProfilePostItem;
