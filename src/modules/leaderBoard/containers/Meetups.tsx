import {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import colors from '../../../theme/colors';
import {units} from '../../../utils/helpers';

import CurrentUserItem from '../components/CurrentUserItem';
import LeaderBoardUserItem from '../components/LeaderBoardUserItem';
import LeaderBoardUsersHeader from '../components/LeaderBoardUsersHeader';
import {useCommunityRank} from '../hooks/useCommunityRank';
import {useSelector} from 'react-redux';
import {userSelector} from '../../../store/auth/userSelectors';

const Meetup = () => {
  const [isVisible, setIsVisible] = useState(true);
  const {rankItems, winners, currentUser, isLoading} = useCommunityRank();

  const isWinners =
    Object.values(winners)?.filter(e => e?.userId || e?.userId2)?.length > 0;
  const currenUserIndex = currentUser?.point || 0;
  const navigation: any = useNavigation();

  const userIsinTop3 = useMemo(
    () => Object.values(winners).find(e => e.userId === user?._id),
    [winners],
  );

  const {user} = useSelector(userSelector);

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
  }, [currenUserIndex, currentUser]);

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
        data={rankItems?.filter(e => e?.username)}
        onScroll={onScroll}
        className="flex-1"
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
        keyExtractor={(item, i) => i?.toString()}
        contentContainerStyle={{backgroundColor: 'white'}}
        renderItem={({item, index}) => (
          <LeaderBoardUserItem
            {...item}
            index={index}
            navigation={navigation}
            logginUserID={user?._id}
          />
        )}
        ListHeaderComponent={
          <LeaderBoardUsersHeader userId={user?._id ?? ""} winners={winners} />
        }
      />
      {userIsinTop3 ? null : isVisible ? (
        <View className="bg-green-100">
          <CurrentUserItem
            index={currenUserIndex + 1}
            avatar={currentUser?.avatar ?? ''}
            username={currentUser?.username ?? ''}
          />
        </View>
      ) : null}
    </View>
  );
};

export default Meetup;
