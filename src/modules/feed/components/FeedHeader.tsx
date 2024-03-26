import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import Icons from '../../../components/Icons';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { AuthStackParamList } from '../../../modules/auth/AuthStackNavigator';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { height, units } from '../../../utils/helpers';
import { useEffect, useState } from 'react';
import {
  restaurantReviewSelector,
  setSelectedPost,
} from '../../../store/restaurant/restaurantSlice';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const FeedHeader = () => {
  const { top } = useSafeAreaInsets();
  const { navigate }: any = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const dispatch = useDispatch();
  const { selectedRestaurant, rating } = useSelector(restaurantReviewSelector);
  // const [sound, setSound] = useState<Audio.Sound>();

  return (
    <View className="flex-row items-center justify-between absolute z-50 pt-5">
      <View
        // locations={[0, 0.2, 0.6, 1]}
        style={{ paddingTop: top + units.vh * 3 }}
        className="flex-row items-center justify-between px-4 pb-3"
        // colors={[
        //   colors['black-o-80'],
        //   colors['black-o-70'],
        //   colors['black-o-40'],
        //   colors['black-o-01'],
        // ]}
      >
        {rating !== null ? (
          <TouchableOpacity
            onPress={() => {
              dispatch(setSelectedPost({ video: null, rating: null }));
              navigate('RestaurentDetail', { item: selectedRestaurant, index: 2 });
            }}>
            <Icon name="keyboard-backspace" color="white" size={30} />
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              onPress={() => navigate('Plastic')}
              className="flex-1 justify-start items-start self-start ">
              <Icons.PlasticLineIcon />
            </TouchableOpacity>
            <View className="flex-1 justify-center items-center">
              <Text className={text({ type: 'r15', class: 'text-white' })}>Feed</Text>
            </View>
            <View className="flex-1 items-end justify-center">
              <Pressable
                onPress={() => navigate('LeaderBoardStack')}
                // onPress={playSound}
                // onPress={() => navigate('RestaurentDetail')}
                className="w-11 h-11 rounded-full bg-black-o-30 justify-center items-center">
                <Icons.LeaderBoardIcon color={'white'} />
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

export default FeedHeader;
