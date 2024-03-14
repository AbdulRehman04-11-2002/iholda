import {Pressable, Text, View} from 'react-native';
import {text} from '../../theme/text';
import {getHitSlop, width} from '../../utils/helpers';

const BottomNavigationItem = ({
  icon,
  onPress,
  notifCount,
}: {
  onPress: () => void;
  icon: React.ReactNode;
  notifCount?: number;
}) => (
  <Pressable
    onPress={onPress}
    style={{width: (width - 32) / 5}}
    className="justify-center items-center"
    hitSlop={getHitSlop({value: 15, left: 20, right: 20})}>
    <View className="h-6 w-6">
      {icon && icon}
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
