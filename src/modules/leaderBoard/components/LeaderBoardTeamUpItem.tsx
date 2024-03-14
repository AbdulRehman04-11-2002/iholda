import {getImageLink} from '../../../modules/moments/helpers/imageHelpers';
import {Image, Text, View} from 'react-native';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {text} from '../../../theme/text';
import {units} from '../../../utils/helpers';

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
}: Props) => {
  const isMe = (id: string) => id === logginUserID;

  const navigateToUserScreen = (userId: string) => {
    navigation?.navigate(
      isMe(userId) ? 'ProfileStack' : 'OtherUserProfileMain',
      {
        userId: userId,
      },
    );
  };
  return (
    <View
      style={{height: units.vh * 10}}
      className={`flex-row items-center justify-between mb-1.5 mt-1.5 px-6 mx-2 rounded-xl bg-cultured ${customContainerClass}`}>
      <View className="flex-row items-center">
        <Text className={text({type: 'm16', class: 'w-8'})}>{index + 4}</Text>
        <View className="flex-row">
          <TouchableOpacity
            onPress={() => navigateToUserScreen(userId)}
            className="border-[3px] border-saffron rounded-full left-2">
            <View className="border-[2px] border-white rounded-full self-center">
              <Image
                source={{uri: getImageLink(avatar)}}
                className="h-10 w-10 rounded-full"
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigateToUserScreen(userId2)}
            className="border-[3px] border-green-500 rounded-full right-2">
            <View className="border-[2px] border-white rounded-full self-center">
              <Image
                source={{uri: getImageLink(avatar2)}}
                className="h-10 w-10 rounded-full"
              />
            </View>
          </TouchableOpacity>
        </View>
        <Text className={text({type: 'm13', class: 'text-[12px]'})}>
          <Text onPress={() => navigateToUserScreen(userId)}>{username}</Text>
          {' & '}
          <Text onPress={() => navigateToUserScreen(userId2)}>{username2}</Text>
        </Text>
      </View>
      <Text className={text({type: 'b13', class: 'mb-2'})}>{point}x</Text>
    </View>
  );
};

export default LeaderBoardTeamUpItem;
