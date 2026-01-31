import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import Icons from '../../../components/Icons';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { AuthStackParamList } from '../../../modules/auth/AuthStackNavigator';
import { text } from '../../../theme/text';
import {
  restaurantReviewSelector,
  setSelectedPost,
} from '../../../store/restaurant/restaurantSlice';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CircularProgress from 'react-native-circular-progress-indicator';
import Video, { ResizeMode } from 'react-native-video';
import mime from 'mime';
import { progressSelector } from '../../../store/postProgress/progressSelector';
import CartBagIcon from '../../../components/CartBagIcon';
interface FeedHeaderProps {
  refetch: () => void;
  setSearchQuery: (query: string) => void;
  searchQuery: string;
}

const FeedHeader = ({ refetch, setSearchQuery, searchQuery }: FeedHeaderProps) => {
  const { top } = useSafeAreaInsets();
  const { navigate }: any = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const dispatch = useDispatch();
  const postsProgresses = useSelector(progressSelector);
  const { selectedRestaurant, rating } = useSelector(restaurantReviewSelector);
  // const [sound, setSound] = useState<Audio.Sound>();

  return (
    <View className="flex-row items-center justify-between absolute z-50 pt-5">
      <View className="flex-row px-4 pb-3">
        {rating !== null ? (
          <TouchableOpacity
            onPress={() => {
              dispatch(setSelectedPost({ video: null, rating: null }));
              navigate('RestaurentDetail', { item: selectedRestaurant, index: 2 });
            }}
          >
            <Icon name="keyboard-backspace" color="white" size={30} />
          </TouchableOpacity>
        ) : (
          <>
            <View>
              <TouchableOpacity
                onPress={() => navigate('UnifiedSearch', { initialTab: 'shopping' })}
                className="justify-start items-center self-start"
              >
                <Icons.PlasticLineIcon />
              </TouchableOpacity>
              <View className="gap-1 pt-2">
                {postsProgresses.map(
                  (e: any) =>
                    !e.isCompleted && (
                      <View
                        key={e.id}
                        className="rounded-full z-[999999] w-[40] h-[40] overflow-hidden"
                      >
                        {mime.getType(e.thumbnail)?.toLowerCase()?.includes('video') ? (
                          <Video
                            resizeMode={ResizeMode.COVER}
                            paused
                            source={{
                              uri: e.thumbnail,
                            }}
                            style={{ position: 'absolute', width: '100%', height: '100%' }}
                          />
                        ) : (
                          <Image
                            source={{
                              uri: e.thumbnail.includes('file://')
                                ? e.thumbnail
                                : 'file://' + e.thumbnail,
                            }}
                            className="absolute w-full h-full"
                          />
                        )}
                        <CircularProgress
                          value={e.progress}
                          inActiveStrokeColor={'#ffff'}
                          inActiveStrokeOpacity={1}
                          progressValueColor={'#fff'}
                          valueSuffix={'%'}
                          activeStrokeWidth={2}
                          inActiveStrokeWidth={2}
                          radius={20}
                          progressValueFontSize={11}
                          valueSuffixStyle={{ fontSize: 11 }}
                          progressValueStyle={{ fontWeight: '500' }}
                          onAnimationComplete={() => {
                            if (e.progress >= 100) {
                              refetch(); // Refresh the feed data
                              // Or dispatch an action to update the post status
                            }
                          }}
                        />
                      </View>
                    )
                )}
              </View>
            </View>
            <View className=" justify-start pt-4 flex-1 items-center ">
              <View className="flex-row gap-4">
                <TouchableOpacity onPress={() => setSearchQuery('following')}>
                  <Text
                    className={text({
                      type: 'r16',
                      class: `${
                        searchQuery === 'following' ? 'text-white' : 'text-gray-300'
                      } font-bold`,
                    })}
                  >
                    Following
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text
                    className={text({
                      type: 'r16',
                      class: `${searchQuery === '' ? 'text-white' : 'text-gray-300'} font-bold`,
                    })}
                  >
                    For you
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View className="">
              <Pressable
                onPress={() => navigate('ShopActivity')}
                // onPress={playSound}
                // onPress={() => navigate('RestaurentDetail')}
                className="justify-start items-center self-start bg-black rounded-full"
              >
                <CartBagIcon />
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

export default FeedHeader;
