import { Pressable, Text, View } from 'react-native';
import { text } from '../../theme/text';
import { getHitSlop, width } from '../../utils/helpers';
import Icons from '../Icons';

const ICON_FRAME_SIZE = 32;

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
    hitSlop={getHitSlop({ value: 15, left: 20, right: 20 })}
  >
    <View
      className="relative items-center justify-center"
      style={{ height: ICON_FRAME_SIZE, width: ICON_FRAME_SIZE }}
    >
      {icon && icon}
      {messageIcon ? (
        <View className="absolute -right-1 top-0">
          <Icons.ProfileMessageIcon />
        </View>
      ) : null}
      {notifCount ? (
        <View className="absolute -right-1 -top-1 h-4 w-4 items-center justify-center rounded-full bg-[#FF0200]">
          <Text
            className={text({
              type: 'l13',
              class: 'text-white text-[10px] font-semibold',
            })}
          >
            {notifCount}
          </Text>
        </View>
      ) : null}
    </View>
  </Pressable>
);

export default BottomNavigationItem;
