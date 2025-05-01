import { View, Pressable, Text } from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { formatNumberInUnits } from '../containers/Community';

const CommunityPoints = ({
  cp,
  lastcp,
  width = 20,
  innerWidth = 15,
  heading = true,
  extraHeadingClass,
}: {
  cp: number;
  lastcp: number;
  width?: number;
  innerWidth?: number;
  heading?: boolean;
  extraHeadingClass?: string;
}) => (
  <View className="justify-center items-center">
    <View
      style={{ height: units.vw * width, width: units.vw * width }}
      className="bg-slate-800 rounded-full justify-center items-center">
      <View
        style={{
          height: units.vw * innerWidth,
          width: units.vw * innerWidth,
          borderWidth: 3,
          borderColor: '#01ff30',
        }}
        className="rounded-full justify-center items-center">
        <View className="flex-row items-center">
          {width !== 20 ? (
            <Text className={text({ type: 'b30', class: 'text-white font-bold' })}>
              {formatNumberInUnits(cp)}
            </Text>
          ) : (
            <Text className={text({ type: 'b12', class: 'text-white font-bold' })}>
              {formatNumberInUnits(cp)}
            </Text>
          )}
          <View className={`items-center justify-center ${width !== 20 && 'ml-1.5'}`}>
            {width !== 20 ? (
              <Icons.GreenTriangleIcon />
            ) : (
              <Icons.GreenTriangleIcon width={15} height={6} />
            )}
            {width !== 20 ? (
              <Text className={text({ type: 'm12', class: 'text-white' })}>
                +{formatNumberInUnits(lastcp)}
              </Text>
            ) : (
              <Text className={text({ class: 'text-white text-[8px]' })}>
                +{formatNumberInUnits(lastcp)}
              </Text>
            )}
          </View>
        </View>
      </View>
    </View>
    {/* {heading && (
      <Text className={`mt-2 text-[#707171] text-[14px] text-center w-full ${extraHeadingClass}`}>
        Community Points
      </Text>
    )} */}
  </View>
);

export default CommunityPoints;
