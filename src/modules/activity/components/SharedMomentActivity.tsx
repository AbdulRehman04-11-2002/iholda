import { Image, Text, TouchableOpacity, View } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { text } from '../../../theme/text';

type Props = {
  title: string;
  subTitle: string;
  momentThumbnail: string;
  onPressAvatar1?: () => void;
  onPressAvatar2?: () => void;
  avatars: {
    user1: string;
    user2: string;
  };
  time?: string;
  onPress?: () => void;
  containerClassName?: string;
};

const SharedMomentActivity = ({
  title,
  subTitle,
  avatars,
  momentThumbnail,
  time = '30s',
  onPressAvatar1,
  onPressAvatar2,
  onPress,
  containerClassName = '',
}: Props) => (
  <TouchableOpacity
    className={`flex-row items-center mb-3 ${containerClassName}`}
    onPress={onPress}
  >
    <View className="flex-row">
      <View className="rounded-full border-[3px] border-saffron bg-gray-400 justify-center items-center">
        <View className="rounded-full border-[2px] border-white justify-center items-center">
          <CustomProfileAvatar
            photo={avatars.user1}
            size={40}
            redirectToProfile={false}
            onPress={onPressAvatar1}
            extraStyles={{ borderRadius: 9999 }}
          />
        </View>
      </View>
      <View className="rounded-full  right-4 border-[3px] border-green-400  bg-gray-400">
        <View className="rounded-full border-[2px] border-white justify-center items-center">
          <CustomProfileAvatar
            photo={avatars.user2}
            size={40}
            redirectToProfile={false}
            onPress={onPressAvatar2}
            extraStyles={{ borderRadius: 9999 }}
          />
        </View>
      </View>
    </View>
    <View className="ml-1 flex-1">
      <Text numberOfLines={2} className={text({ type: 'b15' })} style={{ color: '#606060' }}>
        {title}
      </Text>
      <Text className={text({ type: 'r12', class: ' mt-1.5' })}>
        {subTitle} <Text className={text({ type: 'm12', class: 'text-red-500' })}>{time}</Text>
      </Text>
    </View>
    {momentThumbnail ? (
      <View>
        <Image
          source={{ uri: momentThumbnail }}
          className="h-10 w-10 rounded-md"
          resizeMode="cover"
        />
      </View>
    ) : null}
  </TouchableOpacity>
);

export default SharedMomentActivity;
