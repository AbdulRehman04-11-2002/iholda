import { Image, Text, View } from 'react-native';
import Animated, { interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Button from '../../../components/Button';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import Entypo from 'react-native-vector-icons/Entypo';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { userSelector } from '../../../store/auth/userSelectors';

type Props = {
  top: number;
  avatar: string;
  username: string;
  isCurrentUser: boolean;
  activeY: SharedValue<number>;
  showSettings?: boolean;
  scrollToTop: any;
  otherUser: any;
};

const ScrolledHeader = ({
  top,
  avatar,
  activeY,
  username,
  isCurrentUser,
  showSettings = true,
  scrollToTop,
  otherUser,
}: Props) => {
  const navigation: any = useNavigation();
  const route = useRoute();
  const { isRecordButtonVisible, selectedUserData } = useSelector(state => state.ui);
  const { user } = useSelector(userSelector);
  const [followed, setFollowed] = useState<boolean>(otherUser?.followers?.includes(user?._id));
  const [otherUserData, setOtherUserData] = useState<any>(otherUser);
  const headerHeight = units.vh * 8;
  const animatedStyle = useAnimatedStyle(() => ({
    top: interpolate(
      activeY.value >= units.vh * 40 ? units.vh * 40 : activeY.value,
      [0, units.vh * 40],
      [-units.vh * 8 - top - 16, 0]
    ),
  }));

  useEffect(() => {
    if (selectedUserData?._id) {
      setFollowed(selectedUserData?.followers?.includes(user?._id));
      setOtherUserData(selectedUserData);
    }
  }, [selectedUserData]);

  function followUnfollowUser(_id: any) {
    throw new Error('Function not implemented.');
  }

  return (
    <Animated.View
      className={'flex-row items-center space-x-2 bg-white w-full px-6 absolute z-20'}
      style={[
        {
          paddingBottom: 8,
          top: -headerHeight,
          paddingTop: top + 8,
          height: headerHeight + 16,
          justifyContent: 'space-between',
        },
        animatedStyle,
      ]}>
      <View className="flex-row items-center space-x-2">
        <TouchableOpacity onPress={scrollToTop}>
          <Entypo name="chevron-thin-left" color={'black'} size={20} />
        </TouchableOpacity>
        {(route.name === 'Profile' || route.name === 'OtherUserProfile') && (
          <Image
            className="h-10 w-10 rounded-full"
            source={{
              uri: getImageLink(isRecordButtonVisible ? selectedUserData?.photo?.mediaId : avatar),
            }}
          />
        )}
        <Text className={text({ type: 'r13', class: 'text-black' })}>
          {isRecordButtonVisible ? selectedUserData.firstName : username}
        </Text>
      </View>
      <View>
        {showSettings ? (
          <Button
            type="solid"
            title={
              isCurrentUser && !isRecordButtonVisible
                ? 'Settings'
                : followed
                ? 'Followed'
                : 'Follow'
            }
            customContainer="rounded-md self-center py-1 px-3 bg-white border-b1 border-black-o-20"
            customTextClass={text({ type: 'r12', class: 'text-black h-4' })}
            onPress={() => {
              if (isCurrentUser === true && isRecordButtonVisible === false) {
                navigation.navigate('SettingsStack');
              } else {
                followUnfollowUser(otherUserData._id);
              }
            }}
          />
        ) : null}
      </View>
    </Animated.View>
  );
};

export default ScrolledHeader;
