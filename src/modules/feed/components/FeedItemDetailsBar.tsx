import { Image, Text, View, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { useState } from 'react';
import Icon from 'react-native-vector-icons/FontAwesome';
import { toast } from 'sonner-native';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import { profileApi } from '../../../services/profile/profile.api';
import { getApiErrorMessage } from '../../../services/client/error';

type FeedItemDetailsBarProps = {
  dispatch: any;
  paddingBottom?: number;
  restaurantData?: any;
  userFirst: {
    avatar: string;
    username: string;
    emotion?: string;
  };
  userSecond: {
    avatar: string;
    username: string;
    emotion?: string;
  };
  product?: any;
  caption: string;
  subText: string;
  navigate: any;
  userId1: string;
  rating: number | null;
  userId2: string;
  users: any;
  loggedInUser: any;
  isOtherUserFollowed: boolean;
};

const TAG_PATTERN = /(@[a-zA-Z0-9._]+|#[a-zA-Z0-9_]+)/g;

const StarRating = ({ rating }: any) => {
  let stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Icon
        key={i}
        name={i <= rating ? 'star' : 'star-o'}
        size={24}
        color={i <= rating ? '#ffcb57' : 'white'}
      />
    );
  }
  return <View style={{ flexDirection: 'row', gap: 5 }}>{stars}</View>;
};

const FeedItemDetailsBar = ({
  userFirst,
  userSecond,
  caption,
  subText,
  navigate,
  paddingBottom = 12,
  userId1,
  userId2,
  dispatch,
  rating,
  product,
  restaurantData,
  loggedInUser: user,
  isOtherUserFollowed,
}: FeedItemDetailsBarProps) => {
  console.log('Rendering FeedItemDetailsBar', { product });
  const [isFollowed, setIsFollowed] = useState(false);
  const [isFollowed2, setIsFollowed2] = useState(false);
  const [numOfSubTextLines, setNumOfSubTextLines] = useState<number | undefined>(2);
  const toggleFollowMutation = useToggleFollowUserMutation();

  const followUnfollowUser = async (userId: string, userNum: number) => {
    try {
      toggleFollowMutation.mutate(
        { userId, followed: false },
        {
          onSuccess: () => {
            if (userNum === 1) setIsFollowed(true);
            else setIsFollowed2(true);
          },
        }
      );
    } catch (error) {
      // console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };

  const isMe = (id: string) => id === user?._id;
  const isUser1AlreadyFollowed = isOtherUserFollowed;

  const isUser2AlreadyFollowed = isOtherUserFollowed;

  const openProfileById = (profileId: string) => {
    console.log('Opening profile with ID:', profileId);
    const isCurrentUser = isMe(profileId);
    dispatch(setOtherUserProfileId(profileId));
    navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  };

  const onMentionPress = async (mention: string) => {
    const username = mention.replace(/^@+/, '').trim();
    if (!username) return;

    try {
      const response = await profileApi.getUserByUsername(username);
      const profileId = response?.data?.user?.data?._id;
      if (!profileId) {
        toast.error('User not found');
        return;
      }
      openProfileById(profileId);
    } catch (error) {
      toast.error('Unable to open profile', { description: getApiErrorMessage(error) });
    }
  };

  const onHashtagPress = (hashtag: string) => {
    if (!hashtag) return;
    navigate('FeedMomentsSearch', { initialTab: 'all', initialSearch: hashtag });
  };

  const renderTextWithInteractiveTags = (value: string) => {
    if (!value) return '';

    const nodes: JSX.Element[] = [];
    let cursor = 0;
    let key = 0;

    value.replace(TAG_PATTERN, (token, _group, offset) => {
      if (offset > cursor) {
        nodes.push(<Text key={`txt-${key++}`}>{value.slice(cursor, offset)}</Text>);
      }

      if (token.startsWith('@')) {
        nodes.push(
          <Text
            key={`tag-${key++}`}
            onPress={() => onMentionPress(token)}
            style={{ fontWeight: '700', textDecorationLine: 'underline' }}
          >
            {token}
          </Text>
        );
      } else {
        nodes.push(
          <Text
            key={`tag-${key++}`}
            onPress={() => onHashtagPress(token)}
            style={{ fontWeight: '700', textDecorationLine: 'underline' }}
          >
            {token}
          </Text>
        );
      }

      cursor = offset + token.length;
      return token;
    });

    if (cursor < value.length) {
      nodes.push(<Text key={`txt-${key++}`}>{value.slice(cursor)}</Text>);
    }

    return nodes;
  };
  return (
    <View className="absolute bottom-0 w-full">
      <LinearGradient
        colors={[
          colors['black-o-01'],
          colors['black-o-10'],
          colors['black-o-50'],
          colors['black-o-60'],
        ]}
        locations={[0, 0.1, 0.6, 1]}
        className="justify-between  z-20 px-3 pt-2"
        style={{ paddingBottom: paddingBottom }}
      >
        <View className="ml-2 mb-5">
          <View className="flex-row items-center pl-6">
            {userSecond?.username ? <Text className="rotate-30">{userFirst.emotion}</Text> : null}
            {userSecond?.username ? (
              <Text className="-rotate-30 right-1.5">{userSecond.emotion}</Text>
            ) : null}
          </View>
          <View className="flex-row mb-3 items-center">
            <TouchableOpacity
              onPress={() => {
                const isCurrentUser = isMe(userId1 ?? '');
                if (!isCurrentUser) {
                  dispatch(setOtherUserProfileId(userId1));
                }
                navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
              }}
              className="rounded-full border-[3px] border-saffron bg-gray-400 justify-center items-center"
            >
              <Image source={{ uri: userFirst?.avatar }} className="w-11 h-11 rounded-full" />
              {isMe(userId1) || isFollowed ? null : isUser1AlreadyFollowed ? null : (
                <TouchableOpacity
                  onPress={() => followUnfollowUser(userId1, 1)}
                  className="h-[20] w-[20] bg-[#05a9f4] absolute bottom-[-10] left-3 items-center justify-center rounded-full"
                >
                  <Text className="text-white text-15">+</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
            {userSecond?.username.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  const isCurrentUser = isMe(userId2 ?? '');
                  if (!isCurrentUser) {
                    dispatch(setOtherUserProfileId(userId2));
                  }
                  navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
                }}
                className="rounded-full  right-4 border-[3px] border-green-400  bg-gray-400"
              >
                <Image source={{ uri: userSecond?.avatar }} className="w-11 h-11 rounded-full" />
                {isMe(userId2) || isFollowed2 ? null : isUser2AlreadyFollowed ? null : (
                  <TouchableOpacity
                    onPress={() => followUnfollowUser(userId2, 2)}
                    className="h-[20] w-[20] bg-[#05a9f4] absolute bottom-[-10] left-3 items-center justify-center rounded-full"
                  >
                    <Text className="text-white text-15">+</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            ) : null}
            <View>
              {rating && (
                <View className="mx-3">
                  <StarRating rating={rating} />
                  <TouchableOpacity
                    onPress={() => {
                      if (!product) return;
                      navigate('ProductDetailScreen', { item: product, previousScreen: 'Feed' });
                    }}
                  >
                    <Text className="text-white text-15 font-bold underline">
                      Click to view this item
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text
                onPress={() => {
                  if (!dispatch || !restaurantData) return;
                  dispatch(setSelectedRestaurant(restaurantData));
                  navigate('RestaurentDetail', { item: restaurantData });
                }}
                style={{ fontWeight: '700' }}
                className={text({
                  type: 'r20',
                  class: 'text-white text-[16px] underline ml-2',
                })}
              >
                {restaurantData?.name}
              </Text>
            </View>
          </View>
          <View className="flex-row">
            <TouchableOpacity
              onPress={() => {
                openProfileById(userId1 ?? '');
              }}
            >
              <Text
                className={text({
                  type: 'r20',
                  class: 'text-white text-center text-[15px]',
                })}
              >
                {userFirst.username}
              </Text>
            </TouchableOpacity>
            {userSecond?.username ? (
              <Text
                className={text({
                  type: 'r20',
                  class: 'text-white text-center text-[15px]',
                })}
              >
                {' '}
                and{' '}
              </Text>
            ) : null}
            {userSecond?.username ? (
              <TouchableOpacity
                onPress={() => {
                  openProfileById(userId2 ?? '');
                }}
              >
                <Text
                  className={text({
                    type: 'r20',
                    class: 'text-white text-center text-[15px]',
                  })}
                >
                  {userSecond.username}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {!!caption && (
            <Text
              numberOfLines={4}
              className={text({ type: 'r15', class: 'text-white mt-1 w-[70%]' })}
              style={{ fontSize: 13 }}
            >
              {renderTextWithInteractiveTags(caption)}
            </Text>
          )}
          {!!subText && (
            <TouchableWithoutFeedback
              onPress={() => setNumOfSubTextLines(prev => (prev ? undefined : 2))}
            >
              <Text
                numberOfLines={numOfSubTextLines}
                style={{
                  fontSize: 13,
                  marginTop: 8,
                  color: 'white',
                  width: '70%',
                  // fontFamily: 'Regular',
                }}
              >
                {renderTextWithInteractiveTags(subText)}
              </Text>
            </TouchableWithoutFeedback>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};

export default FeedItemDetailsBar;
