import { Text, View } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { toast } from 'sonner-native';
import { useDispatch } from 'react-redux';
import { setOtherUserProfileId } from '../../../store/uiSlice';

type Props = {
  index: number;
  customContainerClass?: string;
  avatar: string;
  avatar2: string;
  username: string;
  username2: string;
  point: any;
  navigation: any;
  logginUserID: any;
  userId: any;
  userId2: any;
  isUser1Deleted: boolean;
  isUser2Deleted: boolean;
};

const LeaderBoardTeamUpItem = ({
  index,
  customContainerClass,
  avatar,
  avatar2,
  username,
  username2,
  point,
  navigation,
  logginUserID,
  userId,
  userId2,
  isUser1Deleted,
  isUser2Deleted,
}: Props) => {
  const isMe = (id: string) => id === logginUserID;
  const dispatch = useDispatch();
  const navigateToUserScreen = (userId: string, isUserDeleted: boolean) => {
    if (!checkIfUserDeleted(isUserDeleted)) {
      const isCurrentUser = isMe(userId ?? '');
      if (!isCurrentUser) {
        dispatch(setOtherUserProfileId(userId));
      }
      navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
    }
  };

  const checkIfUserDeleted = (isDeleted: boolean) => {
    if (isDeleted) {
      toast.error('Action Unavailable', {
        description: 'This user has been deleted',
        duration: 1000,
      });
      return true;
    }
    return false;
  };

  return (
    <View
      style={{ height: units.vh * 10 }}
      className={`flex-row items-center justify-between mb-1.5 mt-1.5 px-6 mx-2 rounded-xl bg-cultured ${customContainerClass}`}
    >
      <View className="flex-row items-center">
        <Text className={text({ type: 'm16', class: 'w-8' })}>{index + 4}</Text>
        <View className="flex-row">
          <TouchableOpacity
            onPress={() => navigateToUserScreen(userId, isUser1Deleted)}
            className="border-[3px] border-saffron rounded-full left-2"
          >
            <View className="border-[2px] border-white rounded-full self-center">
              <CustomProfileAvatar
                photo={avatar}
                userName={username}
                size={40}
                redirectToProfile={false}
                extraStyles={{ borderRadius: 9999 }}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigateToUserScreen(userId2, isUser2Deleted)}
            className="border-[3px] border-green-500 rounded-full right-2"
          >
            <View className="border-[2px] border-white rounded-full self-center">
              <CustomProfileAvatar
                photo={avatar2}
                userName={username2}
                size={40}
                redirectToProfile={false}
                extraStyles={{ borderRadius: 9999 }}
              />
            </View>
          </TouchableOpacity>
        </View>
        <Text className={text({ type: 'm13', class: 'text-[12px]' })}>
          <Text onPress={() => navigateToUserScreen(userId, isUser1Deleted)}>{username}</Text>
          {' & '}
          <Text onPress={() => navigateToUserScreen(userId2, isUser2Deleted)}>{username2}</Text>
        </Text>
      </View>
      <Text className={text({ type: 'b13', class: 'mb-2' })}>{point}x</Text>
    </View>
  );
};

export default LeaderBoardTeamUpItem;
