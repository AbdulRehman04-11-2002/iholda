import { View } from 'react-native';
import { Avatar } from '@kolking/react-native-avatar';

const CustomProfileAvatar = ({ photo, userName, size = 40, extraStyles }: any) => {
  return (
    <View>
      {photo ? (
        <Avatar source={{ uri: photo }} size={size} style={extraStyles} />
      ) : (
        <Avatar name={userName} size={size} style={extraStyles} />
      )}
    </View>
  );
};

export default CustomProfileAvatar;
