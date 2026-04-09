import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { text } from '../../../theme/text';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import Screen from '../../../components/Screen';
import type { User } from '../../../types/AuthTypes';

const resolvePhotoUri = (photo?: User['photo'] | string | null) => {
  if (typeof photo === 'string') {
    const trimmedPhoto = photo.trim();
    if (!trimmedPhoto) return null;
    return /^https?:\/\//i.test(trimmedPhoto) ? trimmedPhoto : getImageLink(trimmedPhoto);
  }

  if (photo?.mediaId) {
    return getImageLink(photo.mediaId);
  }

  return null;
};

const ReferralCodeSuccessfulScreen = ({ route }: any) => {
  const result = route.params?.result?.data ?? route.params?.result;
  const referralUser = result?.referralUser;
  const currentUser = result?.user;
  const userImage = useSelector(userSelector);
  const { reset } = useNavigation<any>();

  const inviteePhoto =
    resolvePhotoUri(currentUser?.photo) ??
    resolvePhotoUri(userImage?.user?.photo) ??
    resolvePhotoUri(userImage?.userImage) ??
    getImageLink();
  const inviterPhoto = resolvePhotoUri(referralUser?.photo) ?? getImageLink();
  const inviterUsername = referralUser?.userName ?? '';

  return (
    <Screen background="#389DD6">
      <View className="flex-1 bg-blue justify-evenly px-7">
        <ScrollView className="flex-1" contentContainerStyle={{ flex: 1 }}>
          <View className="flex-1 justify-evenly ">
            <View>
              <Text
                className={text({
                  type: 'm48',
                  class: 'text-center text-white-o-70 mb-8',
                })}
              >
                All Done!
              </Text>
              <View className="self-center mb-20">
                <View className="flex-row items-center">
                  <View className="overflow-hidden border-white rounded-3xl border-4 -mr-8 -rotate-30">
                    <CustomProfileAvatar
                      photo={inviteePhoto}
                      userName={currentUser?.userName}
                      size={112}
                      extraStyles={{ borderRadius: 0 }}
                      redirectToProfile={false}
                    />
                  </View>
                  <View className="overflow-hidden border-white rounded-3xl border-4 rotate-30">
                    <CustomProfileAvatar
                      photo={inviterPhoto}
                      userName={inviterUsername}
                      size={112}
                      extraStyles={{ borderRadius: 0 }}
                      redirectToProfile={false}
                    />
                  </View>
                </View>
              </View>
            </View>
            <View className="mb-5 bg-slate-300 py-5 px-2 rounded-2xl">
              <Text
                className={text({
                  class: 'text-black-o-80 text-center',
                  type: 'r12',
                })}
              >
                {inviterUsername
                  ? `@${inviterUsername} invited you so you both will receive`
                  : 'You were invited so you both will receive'}
              </Text>
              <View className="mt-7 flex-row items-center">
                <View className="overflow-hidden rounded-full border-4 border-white">
                  <CustomProfileAvatar
                    photo={inviterPhoto}
                    userName={inviterUsername}
                    size={56}
                    extraStyles={{ borderRadius: 0 }}
                    redirectToProfile={false}
                  />
                </View>
                <View
                  style={{
                    shadowColor: '#000',
                    shadowOffset: {
                      width: 0,
                      height: 1,
                    },
                    shadowOpacity: 0.2,
                    shadowRadius: 1.41,

                    elevation: 2,
                  }}
                  className="px-7 py-2 rounded-full bg-yellow-300 ml-4"
                >
                  <Text className={text({ type: 'b20' })}>25cp</Text>
                </View>
              </View>
              <View className="mb-5 flex-row items-center justify-end">
                <View
                  style={{
                    shadowColor: '#000',
                    shadowOffset: {
                      width: 0,
                      height: 1,
                    },
                    shadowOpacity: 0.2,
                    shadowRadius: 1.41,

                    elevation: 2,
                  }}
                  className="px-10 py-2 rounded-full bg-[#c3edc5] mr-4"
                >
                  <Text className={text({ type: 'b20', class: 'text-[#4e5f4f]' })}>25cp</Text>
                </View>
                <View className="overflow-hidden rounded-full border-4 border-white">
                  <CustomProfileAvatar
                    photo={inviteePhoto}
                    userName={currentUser?.userName}
                    size={56}
                    extraStyles={{ borderRadius: 0 }}
                    redirectToProfile={false}
                  />
                </View>
              </View>
            </View>
            <Button
              title="Close"
              customContainer="self-center"
              type="borderedSolid"
              extraStyles={{ borderWidth: 5, borderColor: 'white', width: 180 }}
              onPress={() => reset({ index: 0, routes: [{ name: 'BottomTabs' }] })}
            />
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

export default ReferralCodeSuccessfulScreen;
