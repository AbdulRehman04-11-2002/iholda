import {Image, Text, TouchableOpacity, View} from 'react-native';
import Icons from '../../../components/Icons';
import {text} from '../../../theme/text';
import {RankItemType} from '../../../types/LeaderBoardTypes';
import {units} from '../../../utils/helpers';
import {getImageLink} from '../../../modules/moments/helpers/imageHelpers';

type Props = RankItemType;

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
      className="flex-row items-center justify-between pb-2 pt-2 border-b-[0.4px] border-black-o-20 mx-6 bg-white">
      <View className="flex-row items-center">
        <Text className={text({type: 'm16', class: 'w-8'})}>
          {(index ? index : 0) + 4}
        </Text>
        <TouchableOpacity
          onPress={() => navigateToUserScreen(userId)}
          className="flex-row items-center">
          <View className="border-4 border-saffron rounded-full self-center ml-4 mr-4">
            <Image
              className="h-10 w-10 rounded-full"
              source={{uri: getImageLink(avatar)}}
            />
          </View>
          <Text className={text({type: 'm13', class: 'text-[13px]'})}>
            {username}
          </Text>
        </TouchableOpacity>
      </View>
      <View className="justify-end items-end">
        <Text className={text({type: 'b13', class: 'mb-2'})}>{point}</Text>
        {pointStatus === 'UP' && <Icons.TriangleUp />}
        {pointStatus === 'DOWN' && <Icons.TriangleDown />}
      </View>
    </View>
  );
};

export default LeaderBoardUserItem;
