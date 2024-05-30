import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { Image, Text, View, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { selectUser } from '../../../store/userDataSlice';
import { text } from '../../../theme/text';

type Props = {
  title: string;
  subTitle: string;
  momentThumbnail: string;
  lastUserUsername: string;
  time?: any;
  onPress?: any;
  user1Photo?: any;
  user2Photo?: any;
  tree?:any;
  onPressAvatar1?: () => void;
  onPressAvatar2?: () => void;
};

const MultipleUsersActivity = ({
  title,
  subTitle,
  momentThumbnail,
  lastUserUsername,
  user1Photo,
  onPressAvatar1,
  onPressAvatar2,
  time,
  onPress,
  user2Photo,
  tree
}: Props) => {
  const userData: any = useSelector(userSelector)?.user;
  return (
    <TouchableOpacity className="flex-row items-center mb-7" onPress={onPress}>
      <View className="flex-row">
        <TouchableOpacity
          onPress={onPressAvatar1}
          className="rounded-full border-[3px] border-white bg-gray-400 justify-center items-center">
          <CustomProfileAvatar userName={lastUserUsername} photo={user1Photo} size={30} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onPressAvatar2}
          className="rounded-full  right-7 border-[3px] border-white bg-gray-400 top-2.5 ">
          <CustomProfileAvatar userName={userData.userName} photo={user2Photo} size={30} />
        </TouchableOpacity>
      </View>
      <View className="flex-1 right-4">
        <Text numberOfLines={2} className={text({ type: 'b15' })} style={{ color: '#606060' }}>
          {title}
        </Text>
        <Text className={text({ type: 'r12', class: 'mt-1.5 mr-1.5' })}>
          {subTitle}
          <Text className={text({ type: 'b12' })}>{lastUserUsername}</Text>
          <Text className={text({ type: 'm12', class: 'text-red-500' })}>
            {' '}
            {time ? time : '30s'}
          </Text>
        </Text>
      </View>
      {momentThumbnail && (
        <View>
          <Image source={{ uri: momentThumbnail }} className="w-10 h-10 rounded-md" />
        </View>
      )}

      { tree && (<View className='rounded-[5px] border border-[#30c04f] rounded-md' >
        <Image source={require('../../../../assets/images/Seed.png')} className="w-8 h-8 rounded-md" />

        </View>)}
    </TouchableOpacity>
  );
};

export default MultipleUsersActivity;
