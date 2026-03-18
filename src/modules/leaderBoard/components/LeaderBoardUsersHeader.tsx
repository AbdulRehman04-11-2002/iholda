import { Text, TouchableOpacity, View } from 'react-native';
import Button from '../../../components/Button';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { text } from '../../../theme/text';
import { RankItemType } from '../../../types/LeaderBoardTypes';
import { units } from '../../../utils/helpers';
import { useNavigation } from '@react-navigation/native';
import { toast } from 'sonner-native';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useDispatch } from 'react-redux';

type Props = {
  winners: { first: RankItemType; second: RankItemType; third: RankItemType };
  userId: string;
};

const LeaderBoardUsersHeader = ({ winners, userId: logginUserID }: Props) => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const isMe = (id: string) => id === logginUserID;

  const navigateToUserScreen = (user: RankItemType) => {
    if (!checkIfUserDeleted(user.isUser1Deleted)) {
      const isCurrentUser = isMe(user?.userId ?? '');
      if (!isCurrentUser) {
        dispatch(setOtherUserProfileId(user?.userId));
      }
      navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
    }
  };

  const checkIfUserDeleted = (isDeleted: boolean) => {
    if (isDeleted) {
      toast.error('Action Unavailable', {
        description: 'This user has been deleted',
        duration: 1000,
      });
      return true;
    }
    return false;
  };

  return (
    <View className="bg-black">
      <View>
        <Button
          type="solid"
          title="Price : $500"
          customContainer="bg-saffron self-center px-7 rounded-md py-3 mt-5 mb-4"
        />
        <Text
          className={text({
            type: 'r13',
            class: 'text-white-o-80 text-center px-4 mb-3',
          })}
        >
          Ranking is done based on the number of people you meet physically and shared a moment
          with.
        </Text>
      </View>
      <View>
        {winners?.first?.username ? (
          <View className="items-center">
            <TouchableOpacity
              onPress={() => navigateToUserScreen(winners.first)}
              className="border-4 border-white rounded-full self-center"
            >
              <CustomProfileAvatar
                photo={winners?.first?.avatar}
                userName={winners?.first?.username}
                size={64}
                redirectToProfile={false}
                extraStyles={{ borderRadius: 9999 }}
              />
              <View className="absolute -bottom-3 self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-saffron">
                <Text className={text({ type: 'b12', class: 'text-white' })}>1</Text>
              </View>
            </TouchableOpacity>
            <Text
              className={text({
                type: 'm9',
                class: 'text-white mt-2.5 text-[10px]',
              })}
            >
              {winners?.first?.username}
            </Text>
            <View className="bg-extraLightBlue px-5 py-0.5 rounded-md justify-center items-center mt-1.5">
              <Text className={text({ type: 'm12', class: 'text-black' })}>
                {winners?.first?.point}
              </Text>
            </View>
          </View>
        ) : (
          <View className="h-10" />
        )}
        <View
          className="flex-row justify-between bottom-6"
          style={{ marginHorizontal: units.vw * 12 }}
        >
          {winners?.second?.username ? (
            <View className="justify-center items-center">
              <TouchableOpacity
                onPress={() => navigateToUserScreen(winners.second)}
                className="border-2 border-white rounded-full"
              >
                <CustomProfileAvatar
                  photo={winners?.second?.avatar}
                  userName={winners?.second?.username}
                  size={40}
                  redirectToProfile={false}
                  extraStyles={{ borderRadius: 9999 }}
                />
                <View className="absolute -bottom-4 self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-white">
                  <Text className={text({ type: 'b12', class: 'text-white' })}>2</Text>
                </View>
              </TouchableOpacity>
              <Text
                className={text({
                  type: 'm12',
                  class: 'text-white mt-4 text-[10px]',
                })}
              >
                {winners?.second?.username}
              </Text>
              <View className="bg-extraLightBlue px-3 py-0.5 rounded-md justify-center items-center mt-1.5">
                <Text className={text({ type: 'm12', class: 'text-black' })}>
                  {winners?.first?.point}
                </Text>
              </View>
            </View>
          ) : null}

          {winners?.third?.username ? (
            <View className="justify-center items-center">
              <TouchableOpacity
                onPress={() => navigateToUserScreen(winners.third)}
                className="border-2 border-white rounded-full "
              >
                <CustomProfileAvatar
                  photo={winners?.third?.avatar}
                  userName={winners?.third?.username}
                  size={40}
                  redirectToProfile={false}
                  extraStyles={{ borderRadius: 9999 }}
                />
                <View className="absolute -bottom-4 self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-white">
                  <Text className={text({ type: 'b12', class: 'text-white' })}>3</Text>
                </View>
              </TouchableOpacity>
              <Text
                className={text({
                  type: 'm12',
                  class: 'text-white mt-4 text-[10px]',
                })}
              >
                {winners?.third?.username}
              </Text>
              <View className="bg-extraLightBlue px-3 py-0.5 rounded-md justify-center items-center mt-1.5">
                <Text className={text({ type: 'm12', class: 'text-black' })}>
                  {winners?.third?.point}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default LeaderBoardUsersHeader;
