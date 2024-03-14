import {Image, ImageSourcePropType, Text, View} from 'react-native';
import Icons from '../../../components/Icons';
import {text} from '../../../theme/text';
import {vh} from '../../../utils/ViewportUnits';

type Props = {
  bgColor: string;
  comment: string;
  username: string;
  image: ImageSourcePropType;
};

const UserCommentItem = ({bgColor, comment, username, image}: Props) => (
  <View
    className="bg-teaGreen rounded-xl p-4 mb-8 pb-8"
    style={{backgroundColor: bgColor, minHeight: vh(18)}}>
    <View className="flex-row items-center">
      <View
        style={{
          padding: 3,
          backgroundColor: 'white',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 50,
        }}>
        <Image source={image} className="w-10 h-10 rounded-full" />
      </View>
      <View className="flex-row ml-2 items-center">
        <Text className={text({type: 'r15'})} style={{}}>
          {username}
        </Text>
        <Icons.VerifiedBadgeIcon />
      </View>
    </View>
    <Text className={text({type: 'r15', class: 'mt-4 ml-4'})}>{comment}</Text>
  </View>
);

export default UserCommentItem;
