import { Image, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../../components/Button';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { text } from '../../../theme/text';

type Props = {
  title: string;
  subTitle: string;
  postThumbnail?: string;
  showFollowBack?: boolean;
  onPressAvatar?: () => void;
  avatars: {
    user1: string;
  };
  time?: string;
  onPress?: () => void;
  containerClassName?: string;
};

const CommonActivity = ({
  title,
  subTitle,
  avatars,
  postThumbnail,
  showFollowBack,
  time = '30s',
  onPressAvatar,
  onPress,
  containerClassName = '',
}: Props) => (
  <TouchableOpacity
    className={`flex-row items-center mb-3 ${containerClassName}`}
    onPress={onPress}
  >
    <View className="flex-row">
      <View className="rounded-full bg-gray-400 justify-center items-center">
        <CustomProfileAvatar
          photo={avatars.user1}
          size={44}
          redirectToProfile={false}
          onPress={onPressAvatar}
          extraStyles={{ borderRadius: 9999 }}
        />
      </View>
    </View>
    <View className="ml-4 flex-1">
      <Text numberOfLines={2} className={text({ type: 'b15' })} style={{ color: '#606060' }}>
        {title}
      </Text>
      <Text className={text({ type: 'r12', class: ' mt-1.5' })}>
        {subTitle} <Text className={text({ type: 'm12', class: 'text-red-500' })}>{time}</Text>
      </Text>
    </View>
    <View>
      {showFollowBack ? (
        <Button
          title="Follow back"
          customContainer="bg-lightBlue px-2 py-1.5 rounded-md"
          customTextClass={text({ type: 'r12', class: 'text-black' })}
        />
      ) : postThumbnail ? (
        <Image
          source={{ uri: postThumbnail }}
          className="h-10 w-10 rounded-md"
          resizeMode="cover"
        />
      ) : null}
    </View>
  </TouchableOpacity>
);

export default CommonActivity;
