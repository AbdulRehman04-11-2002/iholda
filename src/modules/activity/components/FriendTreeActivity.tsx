import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { Image, Text, View, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { selectUser } from '../../../store/userDataSlice';
import { text } from '../../../theme/text';
import FreindTree from '../../profile/screens/FreindTree';

type Props = {
  title: string;
  subTitle: string;
  lastUserUsername: string;
  time?: any;
  onPress?: any;
  user1Photo?: any;
  user2Photo?: any;
  tree?: boolean;
  onPressAvatar1?: () => void;
  onPressAvatar2?: () => void;
  extraContainerClass?: string;
};

const FriendTreeActivity = ({
  title,
  subTitle,
  lastUserUsername,
  user1Photo,
  onPressAvatar1,
  onPressAvatar2,
  time,
  onPress,
  user2Photo,
  tree,
  extraContainerClass,
}: Props) => {
  const userData: any = useSelector(userSelector)?.user;
  return (
    <TouchableOpacity
      className={`flex-row items-center mb-4 p-2 rounded-xl ${extraContainerClass}`}
      onPress={onPress}>
      <View className="flex-row">
        <TouchableOpacity
          onPress={onPressAvatar1}
          className="rounded-full border-[1.5px] border-[#00760e] bg-gray-400 justify-center items-center">
          <CustomProfileAvatar userName={lastUserUsername} photo={user1Photo} size={35} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onPressAvatar2}
          className="rounded-full right-3 border-[1.5px] border-[#00760e] bg-gray-400">
          <CustomProfileAvatar userName={userData.userName} photo={user2Photo} size={35} />
        </TouchableOpacity>
      </View>
      <View className="flex-1 right-1">
        <Text
          numberOfLines={2}
          className={text({ type: 'b15', class: 'font-bold' })}
          style={{ color: '#606060' }}>
          {title}
        </Text>
        <Text className={text({ type: 'r12', class: 'mr-1.5' })}>
          {subTitle}
          <Text className={text({ type: 'b12' })}>{lastUserUsername}</Text>
          <Text className={text({ type: 'm12', class: 'text-red-500' })}>
            {' '}
            {time ? time : '30s'}
          </Text>
        </Text>
      </View>
      {tree && (
        <View className="border border-[#30c04f] rounded-md">
          <Image
            source={require('../../../../assets/images/Seed.png')}
            className="w-7 h-7 rounded-md m-0.5"
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

export default FriendTreeActivity;
