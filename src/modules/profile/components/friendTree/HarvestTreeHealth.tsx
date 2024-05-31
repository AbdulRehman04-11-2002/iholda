import { View, Image, Text } from 'react-native';
import { text } from '../../../../theme/text';
import { units } from '../../../../utils/helpers';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';

export const Harvest = ({
  harvestingApples,
  isOwnProfile,
  title = 'Total Harvest',
}: {
  harvestingApples: number;
  isOwnProfile: boolean;
  title?: string;
}) => {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      className="justify-center items-center"
      onPress={() => isOwnProfile && navigation.navigate('FreindTreeCalculateScreen')}>
      <View
        style={{ height: units.vw * 20, width: units.vw * 20 }}
        className="border-4 border-gray-400 rounded-full justify-center items-center">
        <View className="rounded-full justify-center items-center">
          <View className="flex-row items-center gap-1">
            <Image source={require('../../../../../assets/images/apple.png')} className="w-4 h-5" />
            <Text className={text({ type: 'b12', class: 'text-[#707171]' })}>
              {harvestingApples}
            </Text>
          </View>
        </View>
      </View>
      <Text className="mt-2 text-[#707171] text-[12px] text-center w-24">{title}</Text>
    </TouchableOpacity>
  );
};

export const TreeHealth = ({ health, level }: { health: number; level: number }) => (
  <View className="justify-center items-center">
    <View
      style={{ height: units.vw * 20, width: units.vw * 20 }}
      className="bg-[#008116] rounded-full justify-center items-center">
      <View className="rounded-full justify-center items-center">
        <View className="items-center gap-1">
          <Text className={text({ type: 'b14', class: 'text-white font-black' })}>{health}</Text>
          <Text className={text({ type: 'b10', class: 'text-white' })}>Lv.{level}</Text>
        </View>
      </View>
    </View>
    <Text className="mt-2 text-[#707171] text-[16px] text-center w-24">Tree health</Text>
  </View>
);
