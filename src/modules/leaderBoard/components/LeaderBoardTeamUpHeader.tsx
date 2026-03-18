import { Text, TouchableOpacity, View } from 'react-native';
import Button from '../../../components/Button';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { RankItemType } from '../../../types/LeaderBoardTypes';
import { toast } from 'sonner-native';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useDispatch } from 'react-redux';

type Props = {
  winners: { first: RankItemType; second: RankItemType; third: RankItemType };
  navigation: any;
  logginUserID: any;
};

const LeaderBoardTeamUpHeader = ({ winners, navigation, logginUserID }: Props) => {
  const isMe = (id: string) => id === logginUserID;
  const dispatch = useDispatch();
  const navigateToUserScreen = (userId: string, isUserDeleted: boolean) => {
    if (!checkIfUserDeleted(isUserDeleted)) {
      const isCurrentUser = isMe(userId ?? '');
      if (!isCurrentUser) {
        dispatch(setOtherUserProfileId(userId));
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
          title="$500"
          type="solid"
          customContainer="bg-saffron self-center px-7 rounded-md py-3 mt-5 mb-4"
        />
        <Text
          className={text({
            type: 'r13',
            class: 'text-white-o-80 text-center px-4 mb-3',
          })}
        >
          Ranking is done based on the users who have met each other the most and shared a moment
          within a month.
        </Text>
      </View>
      <View>
        {winners?.first?.userId || winners?.first?.userId2 ? (
          <View className="items-center">
            <View>
              <View className="flex-row">
                {winners.first.userId ? (
                  <TouchableOpacity
                    onPress={() =>
                      navigateToUserScreen(winners.first.userId, winners.first.isUser1Deleted)
                    }
                    className="border-4 border-saffron rounded-full self-center absolute "
                    style={{ right: winners.first.userId2 ? 24 : -2 }}
                  >
                    <View className="border-2 border-white rounded-full self-center">
                      <CustomProfileAvatar
                        photo={winners?.first?.avatar}
                        userName={winners?.first?.username}
                        size={64}
                        redirectToProfile={false}
                        extraStyles={{ borderRadius: 9999 }}
                      />
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View style={{ height: 70, width: 70, right: 0 }} />
                )}
                {winners.first.userId2 ? (
                  <TouchableOpacity
                    onPress={() =>
                      navigateToUserScreen(winners.first.userId2, winners.first.isUser2Deleted)
                    }
                    style={{ left: winners.first.userId ? 24 : -36 }}
                    className="border-4 border-green-500 rounded-full self-center"
                  >
                    <View className="border-2 border-white rounded-full self-center">
                      <CustomProfileAvatar
                        photo={winners?.first?.avatar2}
                        userName={winners?.first?.username2}
                        size={64}
                        redirectToProfile={false}
                        extraStyles={{ borderRadius: 9999 }}
                      />
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View style={{ height: 70, width: 70, left: 0 }} />
                )}
              </View>
              <View className="absolute -bottom-3 self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-saffron">
                <Text className={text({ type: 'b12', class: 'text-white' })}>1</Text>
              </View>
            </View>
            <Text
              className={text({
                type: 'm12',
                class: 'text-white mt-3 text-[12px]',
              })}
            >
              {winners?.first.username} {winners?.first.username2 ? '& ' : null}
              {winners?.first.username2}
            </Text>
            <View className="bg-extraLightBlue px-5 py-0.5 rounded-md justify-center items-center mt-1.5">
              <Text className={text({ type: 'm12', class: 'text-black' })}>
                {winners.first.point}x
              </Text>
            </View>
          </View>
        ) : null}
        <View
          className="flex-row justify-between bottom-6"
          style={{ marginHorizontal: units.vw * 2 }}
        >
          {winners?.second?.userId || winners?.second?.userId2 ? (
            <View>
              <View>
                <View className="flex-row justify-center">
                  {winners.second.userId ? (
                    <TouchableOpacity
                      onPress={() =>
                        navigateToUserScreen(winners.second.userId, winners.second.isUser1Deleted)
                      }
                      style={{ left: winners.second.userId2 ? 8 : 24 }}
                      className="border-[3px] border-saffron rounded-full left-2"
                    >
                      <View className="border-[2px] border-white rounded-full self-center">
                        <CustomProfileAvatar
                          photo={winners?.second?.avatar}
                          userName={winners?.second?.username}
                          size={40}
                          redirectToProfile={false}
                          extraStyles={{ borderRadius: 9999 }}
                        />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={{ height: 50, width: 50, left: 0 }} />
                  )}
                  {winners.second.userId2 ? (
                    <TouchableOpacity
                      style={{ right: winners.second.userId ? 8 : 24 }}
                      onPress={() =>
                        navigateToUserScreen(winners.second.userId2, winners.second.isUser2Deleted)
                      }
                      className="border-[3px] border-green-500 rounded-full right-2"
                    >
                      <View className="border-[2px] border-white rounded-full self-center">
                        <CustomProfileAvatar
                          photo={winners?.second?.avatar2}
                          userName={winners?.second?.username2}
                          size={40}
                          redirectToProfile={false}
                          extraStyles={{ borderRadius: 9999 }}
                        />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={{ height: 50, width: 50, right: 0 }} />
                  )}
                </View>
                <View className="self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-white bottom-2 ">
                  <Text className={text({ type: 'b12', class: 'text-white' })}>2</Text>
                </View>
              </View>
              <View className="items-center justify-center">
                <Text
                  className={text({
                    type: 'm12',
                    class: 'text-white text-[10px]',
                  })}
                >
                  {winners?.second.username} {winners?.second.username2 ? '& ' : null}
                  {winners?.second.username2}
                </Text>
                <View className="bg-extraLightBlue px-3 py-0.5 rounded-md justify-center items-center mt-1.5">
                  <Text className={text({ type: 'm12', class: 'text-black' })}>
                    {winners.second.point}x
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
          {winners?.third?.userId || winners?.third?.userId2 ? (
            <View>
              <View className="justify-center items-center">
                <View className="flex-row">
                  {winners.third.userId ? (
                    <TouchableOpacity
                      onPress={() =>
                        navigateToUserScreen(winners.third.userId, winners.third.isUser1Deleted)
                      }
                      className="border-[3px] border-saffron rounded-full "
                      style={{ left: winners.third.userId2 ? 8 : 24 }}
                    >
                      <View className="border-[2px] border-white rounded-full self-center">
                        <CustomProfileAvatar
                          photo={winners?.third?.avatar}
                          userName={winners?.third?.username}
                          size={40}
                          redirectToProfile={false}
                          extraStyles={{ borderRadius: 9999 }}
                        />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={{ height: 50, width: 50, left: 0 }} />
                  )}
                  {winners.third.userId2 ? (
                    <TouchableOpacity
                      onPress={() =>
                        navigateToUserScreen(winners.third.userId2, winners.third.isUser2Deleted)
                      }
                      style={{ right: winners.third.userId ? 8 : 24 }}
                      className="border-[3px] border-green-500 rounded-full "
                    >
                      <View className="border-[2px] border-white rounded-full self-center">
                        <CustomProfileAvatar
                          photo={winners?.third?.avatar2}
                          userName={winners?.third?.username2}
                          size={40}
                          redirectToProfile={false}
                          extraStyles={{ borderRadius: 9999 }}
                        />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={{ height: 50, width: 50, right: 0 }} />
                  )}
                </View>
                <View className="self-center z-20 w-6 h-6 rounded-full bg-black justify-center items-center border-2 border-white bottom-2 ">
                  <Text className={text({ type: 'b12', class: 'text-white' })}>3</Text>
                </View>
              </View>
              <View className="items-center justify-center">
                <Text
                  className={text({
                    type: 'm12',
                    class: 'text-white text-[10px]',
                  })}
                >
                  {winners?.third.username} {winners?.third.username2 ? '& ' : null}
                  {winners?.third.username2}
                </Text>
                <View className="bg-extraLightBlue px-3 py-0.5 rounded-md justify-center items-center mt-1.5">
                  <Text className={text({ type: 'm12', class: 'text-black' })}>
                    {winners?.third.point}x
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default LeaderBoardTeamUpHeader;
