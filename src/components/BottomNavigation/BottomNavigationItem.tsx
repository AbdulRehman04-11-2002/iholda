import { Pressable, Text, View } from 'react-native';
import { text } from '../../theme/text';
import { getHitSlop, width } from '../../utils/helpers';
import Icons from '../Icons';
import Ionicon from 'react-native-vector-icons/Ionicons';

const BottomNavigationItem = ({
  icon,
  onPress,
  notifCount,
  messageIcon,
}: {
  onPress: () => void;
  icon: React.ReactNode;
  notifCount?: number;
  messageIcon?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    style={{ width: (width - 32) / 5 }}
    className="justify-center items-center"
    hitSlop={getHitSlop({ value: 15, left: 20, right: 20 })}>
    <View className="h-6 w-6">
      {icon && icon}
      {messageIcon ? (
        <View className="-top-1 -right-3 absolute">
          <Icons.ProfileMessageIcon />
        </View>
      ) : null}
      {notifCount ? (
        <View className="h-4 w-4 bg-[#FF0200] rounded-full absolute right-[-10] top-[-4] justify-center items-center">
          <Text
            className={text({
              type: 'l13',
              class: 'text-white text-[10px] font-semibold',
            })}>
            {notifCount}
          </Text>
        </View>
      ) : null}
    </View>
  </Pressable>
);

export default BottomNavigationItem;
