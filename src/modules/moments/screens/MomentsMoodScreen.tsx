import { useRef, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import Header from '../../../components/Header/Header';
import { useDispatch, useSelector } from 'react-redux';
import { postMomentsParamsSelector } from '../../../store/moments/momentsSelectors';
import { resetState, setMood } from '../../../store/moments/momentsSlice';
import { text } from '../../../theme/text';
import { Video, Image as ImageCompresor } from 'react-native-compressor';
import mime from 'mime';

import MoodSlider from '../components/MoodSlider';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { MomentsMoodParams } from '../../../types/MomentsTypes';
import { getImageLink } from '../helpers/imageHelpers';
import { EMOTIONS } from '../constants';
import { useCurrentUserProfileQuery } from '../../../api/auth/auth.query';
import { API_BASE_URL } from '../../../api/client/baseUrl';
import { getAccessToken } from '../../../api/client/authToken';

const MomentsMoodScreen = ({ route }: { route?: { params: MomentsMoodParams } }) => {
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const pressedBtn = useRef<'SKIP' | 'DONE'>();
  const matchedUser = route?.params.matchedUser;

  // const { mutate, isLoading } = useMutation(Api.postMoments);
  const postMomentsParams = useSelector(postMomentsParamsSelector);
  const { data } = useCurrentUserProfileQuery();
  const { reset } = useNavigation<NavigationProp<MomentsStackParamList>>();

  async function postData(url = '', data: FormData) {
    setIsLoading(true);
    const accessToken = getAccessToken();
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        // 'Content-Type': 'multipart/form-data',
        ...(accessToken ? { accessToken } : null),
      },
      body: data,
    });
    setIsLoading(false);
    // console.log("🚀 ~ file: MomentsMoodScreen.tsx:43 ~ postData ~ response.json():", await  response.text())
    return { ...(await response.json()), status: response.status };
  }

  const goToMomentsUpload = async () => {
    if (!matchedUser || !data) return;
    if (isLoading) return;

    let formdata = new FormData();
    const metMedia = postMomentsParams.moments;

    let imageObject: any, videoObject: any;

    if (metMedia.length) {
      for (const element of [...metMedia]) {
        if (element.type === 'PHOTO') {
          const imgRes = await ImageCompresor.compress(element.file, {
            progressDivider: 10,
            downloadProgress: progress => {
              console.log('downloadProgress: ', progress);
            },
          });

          const imageUri = 'file:///' + imgRes.split('file:/').join('');

          imageObject = {
            name: imgRes.split('/').pop(),
            type: mime.getType(imageUri),
            uri: imgRes,
          };
          formdata.append('post[media]', imageObject);
        }

        if (element.type === 'VIDEO') {
          const result = await Video.compress(
            element.file,
            { compressionMethod: 'auto' },
            progress => {
              console.log('Compression Progress: ', progress);
            }
          );

          const newVideoUri = 'file:///' + result.split('file:/').join('');

          videoObject = {
            name: result.split('/').pop(),
            height: 1920,
            width: 1080,
            type: mime.getType(newVideoUri),
            uri: result,
          };
          formdata.append('post[media]', videoObject);
        }
      }
    }
    formdata.append('post[mediaType]', 'image');

    const moodScale = EMOTIONS.findIndex(e => e === postMomentsParams.mood) + 1;

    if (postMomentsParams.caption) formdata.append('post[text]', postMomentsParams.caption);
    formdata.append('post[visibility]', 'Public');
    // formdata.append('post[subText]', '');
    formdata.append('users[0][user]', data?.data.user._id);
    formdata.append('users[1][user]', matchedUser?.user._id);
    formdata.append('metBefore', `${matchedUser.metBefore}`);
    // formdata.append('users', users);
    formdata.append('mood', (moodScale < 0 ? 1 : moodScale).toString());

    const resData = await postData(`${API_BASE_URL}met`, formdata);

    if (resData.status !== 200) return alert('Something went wrong');
    reset({
      index: 0,
      routes: [{ name: 'MomentsUpload', params: matchedUser }],
    });
    dispatch(resetState());

    return;

    // mutate(formdata, {
    //   onSuccess: data => {
    //     reset({
    //       index: 0,
    //       routes: [{ name: 'MomentsUpload' }],
    //     });
    //     dispatch(resetState());
    //   },
    // });
  };

  return (
    <ScrollView className="bg-black px-7 pb-6 flex-1" contentContainerStyle={{ flex: 1 }}>
      <Header
        centerComponent={
          <Text
            className={text({
              type: 'r16',
              class: 'text-white text-center px-10',
            })}>
            You met @{matchedUser?.user.userName} in person{' '}
            {!matchedUser?.metBefore ? 'for the first time' : ''}. {'\n \n'}
          </Text>
        }
      />
      <View className="flex-1 justify-evenly">
        <View>
          <Text
            className={text({
              class: 'text-white text-center mt-7',
              type: 'm28',
            })}>
            <Text className="text-white-o-70">1x</Text>🎉
          </Text>
          <View className="flex-row self-center mb-20 mt-10">
            <View className="overflow-hidden border-white rounded-3xl border-4  -rotate-30 ">
              <Image
                source={{ uri: getImageLink(data?.data.user.photo.mediaId) }}
                className="w-20 h-20"
              />
            </View>
            <View className="overflow-hidden border-white  rounded-3xl border-4   -left-8 top-2 rotate-30">
              <Image
                source={{
                  uri: getImageLink(matchedUser?.user_profile_image.image),
                }}
                className="w-20 h-20"
              />
            </View>
          </View>
        </View>
        <View>
          <Text
            className={text({
              type: 'b26',
              class: 'text-white text-center px-10',
            })}>
            Mood
          </Text>
          <MoodSlider onChangeMood={mood => dispatch(setMood(mood))} />
        </View>
        <View>
          <Button
            title="Done"
            disabled={isLoading}
            type="borderedSolid"
            isLoading={pressedBtn.current === 'DONE' && isLoading}
            onPress={() => {
              pressedBtn.current = 'DONE';
              goToMomentsUpload();
            }}
            customContainer="self-center px-10"
          />
          <Button
            disabled={isLoading}
            isLoading={pressedBtn.current === 'SKIP' && isLoading}
            title="Skip for now"
            customTextClass="text-13"
            onPress={() => {
              pressedBtn.current = 'SKIP';
              goToMomentsUpload();
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default MomentsMoodScreen;
