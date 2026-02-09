import { Image, Text, TouchableOpacity, View } from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { getHitSlop } from '../../../utils/helpers';
import Feather from 'react-native-vector-icons/Entypo';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';

type FeedItemActionBarProps = {
  onPressLike: () => void;
  onPressShare: () => void;
  onPressComment: () => void;
  onPressBookmark: () => void;
  onPressPostOpts: () => void;
  onPressApple: () => void;
  likes: number;
  comments: number;
  bookmarks: number;
  Apples: number;
  shares: number;
  liked: boolean;
  rating: number | null;
  bookmarked: boolean;
  isVisibleCardSheet: any;
  setIsVisibleCardSheet: any;
  bottomOffset?: number;
};

const FeedItemActionBar = ({
  onPressLike,
  onPressShare,
  onPressComment,
  onPressBookmark,
  onPressApple,
  likes,
  comments,
  shares,
  bookmarks,
  Apples,
  liked,
  rating,
  bookmarked,
  onPressPostOpts,
  bottomOffset = 24,
}: FeedItemActionBarProps) => (
  <View
    className="absolute right-4 z-30 w-9"
    style={{
      bottom: bottomOffset,
    }}
  >
    <TouchableOpacity
      className="mb-7 items-center"
      onPress={onPressLike}
      hitSlop={getHitSlop({})}
    >
      <View className="w-8 h-8 items-center justify-center">
        {liked ? (
          <Feather name="heart" color={'red'} size={30} />
        ) : (
          <Feather name="heart" color={'white'} size={30} />
        )}
      </View>
      <Text className={text({ type: 'r10', class: 'text-white text-center mt-1 w-8' })}>
        {likes}
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      className="mb-7 items-center"
      onPress={onPressComment}
      hitSlop={getHitSlop({})}
    >
      <View className="w-8 h-8 items-center justify-center">
        <Icons.CommentIcon />
      </View>
      <Text className={text({ type: 'r10', class: 'text-white text-center mt-1 w-8' })}>
        {comments}
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      className="mb-7 items-center"
      onPress={onPressShare}
      hitSlop={getHitSlop({})}
    >
      <View className="w-8 h-8 items-center justify-center">
        <Icons.ShareIcon />
      </View>
      <Text className={text({ type: 'r10', class: 'text-white text-center mt-1 w-8' })}>
        {shares}
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      className="mb-7 items-center"
      onPress={onPressBookmark}
      hitSlop={getHitSlop({})}
    >
      <View className="w-8 h-8 items-center justify-center">
        <Icons.BookmarkIcon fill={bookmarked ? '#30b7ff' : 'white'} />
      </View>
      <Text className={text({ type: 'r10', class: 'text-white text-center mt-1 w-8' })}>
        {bookmarks}
      </Text>
    </TouchableOpacity>
    {rating && (
      <TouchableOpacity className="mb-7 items-center" onPress={onPressApple} hitSlop={getHitSlop({})}>
        <View className="w-8 h-8 items-center justify-center">
          <AppleWithBg />
        </View>
        <Text className={text({ type: 'r10', class: 'text-white text-center mt-1 w-8' })}>
          {Apples}
        </Text>
      </TouchableOpacity>
    )}
    <TouchableOpacity className="mb-7 items-center" onPress={onPressPostOpts} hitSlop={getHitSlop({})}>
      <View className="w-8 h-8 items-center justify-center">
        <Feather name="dots-three-horizontal" color={'white'} size={30} />
      </View>
    </TouchableOpacity>
  </View>
);

export default FeedItemActionBar;
