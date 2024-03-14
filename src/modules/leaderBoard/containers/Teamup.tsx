import {useState, useEffect, useMemo} from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
  ActivityIndicator,
  Text,
} from 'react-native';
import {units} from '../../../utils/helpers';

import LeaderBoardTeamUpHeader from '../components/LeaderBoardTeamUpHeader';
import LeaderBoardTeamUpItem from '../components/LeaderBoardTeamUpItem';
import {useCommunityRank} from '../hooks/useCommunityRank';
import colors from '../../../theme/colors';
import {useSelector} from 'react-redux';
import {userSelector} from '../../../store/auth/userSelectors';
import {useNavigation} from '@react-navigation/native';

const TeamUp = () => {
  const [isVisible, setIsVisible] = useState(true);
  const {rankItems, winners, currentUser, isLoading} = useCommunityRank(true);
  const currenUserIndex = currentUser?.point || 0;
  const {user} = useSelector(userSelector);
  const navigation: any = useNavigation();

  const isWinners =
    Object.values(winners)?.filter(e => e?.userId || e?.userId2)?.length > 0;

  const userIsinTop3 = useMemo(
    () =>
      Object.values(winners).find(
        e => e.userId === user?._id || e.userId2 === user?._id,
      ),
    [winners],
  );

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (currenUserIndex < 7) {
      return;
    }

    setIsVisible(
      event.nativeEvent.contentOffset.y <
        units.vh * (currenUserIndex - 6) * 9.5,
    );
  };

  useEffect(() => {
    if (currenUserIndex < 7) {
      setIsVisible(false);
    } else setIsVisible(true);
  }, [currenUserIndex]);

  if (isLoading) {
    return (
      <ActivityIndicator
        color={colors.saffron}
        className="flex-1 self-center"
      />
    );
  }

  return (
    <View className="flex-1">
      <FlatList
        data={rankItems?.filter(e => e.username && e.username2)}
        onScroll={onScroll}
        keyExtractor={(item: any) => item?._id}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator />
          ) : !isWinners ? (
            <View className="bg-black pt-10 flex-1 justify-center items-center">
              <Text className="text-white">No data available</Text>
            </View>
          ) : null
        }
        stickyHeaderIndices={[currenUserIndex - 3]}
        ListHeaderComponent={
          <LeaderBoardTeamUpHeader
            logginUserID={user?._id}
            navigation={navigation}
            winners={winners}
          />
        }
        contentContainerStyle={{backgroundColor: 'white'}}
        renderItem={({item, index}) => (
          <LeaderBoardTeamUpItem
            logginUserID={user?._id}
            navigation={navigation}
            {...item}
            index={index}
          />
        )}
      />
      {userIsinTop3 ? null : isVisible ? (
        <View className="bg-green-100">
          <LeaderBoardTeamUpItem
            userId={currentUser?.userId}
            userId2={currentUser?.userId2}
            logginUserID={user?._id}
            navigation={navigation}
            index={currenUserIndex + 1}
            avatar={currentUser?.avatar ?? ''}
            avatar2={currentUser?.avatar2 ?? ''}
            username2={currentUser?.username2 ?? ''}
            username={currentUser?.username ?? ''}
            point={currentUser?.point ?? ''}
            customContainerClass="bg-green-100"
          />
        </View>
      ) : null}
    </View>
  );
};

export default TeamUp;
