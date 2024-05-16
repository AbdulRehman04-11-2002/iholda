import { Image, Text, TouchableOpacity, View } from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { RankItemType } from '../../../types/LeaderBoardTypes';
import { units } from '../../../utils/helpers';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';
import { setOtherUserProfileId } from '../../../store/uiSlice';

type Props = RankItemType;

interface ExtendedProps extends Props {
  navigation: any;
  logginUserID: any;
}

const LeaderBoardUserItem = ({
  point,
  pointStatus,
  avatar,
  position,
  username,
  index,
  userId,
  navigation,
  logginUserID,
  isUser1Deleted,
}: ExtendedProps) => {
  const isMe = (id: string) => id === logginUserID;
  const dispatch = useDispatch();
  const navigateToUserScreen = (userId: string, isUser1Deleted: boolean) => {
    if (!checkIfUserDeleted(isUser1Deleted)) {
      const isCurrentUser = isMe(userId ?? '');
      if (!isCurrentUser) {
        dispatch(setOtherUserProfileId(userId));
      }
      navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
    }
  };

  const checkIfUserDeleted = (isDeleted: boolean) => {
    if (isDeleted) {
      return Toast.show({
        type: 'error',
        text1: 'Action Unavailable',
        text2: 'This user has been deleted',
        visibilityTime: 1000,
      });
    }
    return false;
  };

  return (
    <View
      style={{ height: units.vh * 10 }}
      className="flex-row items-center justify-between pb-2 pt-2 border-b-[0.4px] border-black-o-20 mx-6 bg-white">
      <View className="flex-row items-center">
        <Text className={text({ type: 'm16', class: 'w-8' })}>{(index ? index : 0) + 4}</Text>
        <TouchableOpacity
          onPress={() => navigateToUserScreen(userId, isUser1Deleted)}
          className="flex-row items-center">
          <View className="border-4 border-saffron rounded-full self-center ml-4 mr-4">
            <Image className="h-10 w-10 rounded-full" source={{ uri: getImageLink(avatar) }} />
          </View>
          <Text className={text({ type: 'm13', class: 'text-[13px]' })}>{username}</Text>
        </TouchableOpacity>
      </View>
      <View className="justify-end items-end">
        <Text className={text({ type: 'b13', class: 'mb-2' })}>{point}</Text>
        {pointStatus === 'UP' && <Icons.TriangleUp />}
        {pointStatus === 'DOWN' && <Icons.TriangleDown />}
      </View>
    </View>
  );
};

export default LeaderBoardUserItem;
