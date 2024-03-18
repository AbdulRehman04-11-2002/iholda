import { Text, TouchableOpacity, View } from 'react-native';
import { text } from '../../../theme/text';

type Props = {
  isRecording: boolean;
  onPressRecord: () => void;
  postType: any;
  time: any;
};

const RecordButton = ({ isRecording, onPressRecord, postType,time }: Props) => (
  <View className="absolute bottom-4 w-full items-center">
    {isRecording && (
      <Text className={text({ type: 'm18', class: 'text-white self-center mb-3' })}>
        {time}
      </Text>
    )}
    <TouchableOpacity
      onPress={onPressRecord}
      className="bg-white w-20 h-20 rounded-[40px] items-center justify-center "
      style={{
        backgroundColor: isRecording ? 'transparent' : 'white',
        borderWidth: 4,
        borderColor: 'white',
      }}>
      {postType === 'PHOTO' && (
        <View
          className={`bg-[#0684FA] border-[0px] w-full rounded-full h-full`}
          style={{
            opacity: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        />
      )}
      {postType === 'VIDEO' && (
        <View
          className={`${
            isRecording
              ? 'bg-red-600 rounded-[0px] h-7 w-7 border-none'
              : 'bg-[#0684FA] w-full rounded-full h-full '
          }`}
          style={{
            opacity: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        />
      )}
    </TouchableOpacity>
  </View>
);

export default RecordButton;
