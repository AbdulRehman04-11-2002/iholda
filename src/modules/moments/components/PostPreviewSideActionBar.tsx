import {Pressable, View} from 'react-native';
import Icons from '../../../components/Icons';

// TODO Add Types
const PostPreviewSideActionBar = ({onPressAudio, isRecording}: any) => (
  <View className="flex-1 z-40 bottom-4 self-center justify-center w-full items-end">
    {/* <Pressable className="mb-8">
      <Icons.AaIcon />
    </Pressable>
    <Pressable className="mb-8">
      <Icons.MusicSignIcon />
    </Pressable> */}
    {/* <Pressable onPress={onPressAudio}>
      <Icons.CircleMicrophoneIcon color={isRecording ? '#05a9f4' : undefined} />
    </Pressable> */}
  </View>
);

export default PostPreviewSideActionBar;
