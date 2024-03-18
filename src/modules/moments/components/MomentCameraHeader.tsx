import { Text, View } from 'react-native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';

type Props = {
  goBack: () => void;
  selectedMomentId?: number;
  matchedUserUsername?: string;
  onDeleteMoment?: () => void;
  showCrossIcon?:any;
};

const MomentCameraHeader = ({
  goBack,
  onDeleteMoment,
  selectedMomentId,
  matchedUserUsername,
  showCrossIcon = true
}: Props) => (
  <View className="absolute w-full"  style={{ zIndex: 9999999999 }}>
    <Header
      customTopHeight={28}
      title={`Moments shared with ${matchedUserUsername}`}
      centerComponent={
        <View className="justify-center items-center left-0 right-0 top-0 bottom-0 absolute z-10">
          {matchedUserUsername ? (
            <Text className={text({ type: 'b12', class: 'text-white text-center' })}>
              Moments shared with{'\n'}@{matchedUserUsername}
            </Text>
          ) : null}
        </View>
      }
      onPressLeft={goBack}
      onPressRight={onDeleteMoment ? onDeleteMoment : () => null}
      leftComponent={showCrossIcon?<Icons.CrossIcon color="white" className="ml-4 z-20" />:<View className='h-10' />}
      rightComponent={selectedMomentId && <Icons.TrashIcon color="white" className="mr-5 z-20" />}
    />
  </View>
);

export default MomentCameraHeader;
