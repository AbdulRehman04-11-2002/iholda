import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { leaderboardApi } from '../../../services/leaderboard/leaderboard.api';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { RankItemType } from '../../../types/LeaderBoardTypes';

export const useCommunityRank = (pair = false) => {
  const { id, username } = useSelector(userCommonInformationSelector);
  const {
    data: metLeaderData,
    isLoading: metLeaderLoading,
    refetch: metLeaderRefetch,
  } = useQuery({
    queryKey: ['communityRank'],
    queryFn: leaderboardApi.getMetLeaderboard,
  });
  const {
    data: metPairLeaderData,
    isLoading: metPairLeaderLoading,
    refetch: metPairLeaderRefetch,
  } = useQuery({
    queryKey: ['communityPairRank'],
    queryFn: leaderboardApi.getMetPairLeaderboard,
  });

  const data: any = pair ? metPairLeaderData : metLeaderData;
  const isLoading = pair ? metPairLeaderLoading : metLeaderLoading;
  const refetch = pair ? metPairLeaderRefetch : metLeaderRefetch;

  const rankItems = useMemo(
    (): RankItemType[] =>
      !data
        ? []
        : data
            ?.map((item: any) => {
              const pointDiff = Number(item.metCount ?? '0') - Number(0);

              const username1 = item?.users ? item.users[0]?.userName : item.user?.userName;
              const username2 = item?.users ? item.users[1]?.userName : item.user?.userName;

              return {
                point: item.metCount?.toString() ?? '',
                userId: item?.users ? item.users[0]?._id : item.user?._id,
                userId2: item?.users ? item.users[1]?._id : '',
                position: item.metCount,
                username: username1 === username ? 'You' : username1,
                username2: username2 === username ? 'You' : username2,
                avatar: item?.users ? item.users[0]?.photo?.mediaId : item.user?.photo?.mediaId,
                avatar2: item?.users ? item.users[1]?.photo?.mediaId : item.user?.photo?.mediaId,
                pointStatus: pointDiff > 0 ? 'UP' : pointDiff === 0 ? 'STABLE' : 'DOWN',
                _id: item?._id,
                isUser1Deleted: item?.users ? item.users[0]?.isDeleted : item.user?.isDeleted,
                isUser2Deleted: item?.users ? item.users[1]?.isDeleted : false,
              };
            })
            .filter((e: any) => e.userId || e.userId2),
    [data]
  );

  const currentUser = useMemo(() => {
    const validRankItems = rankItems?.filter(e => e?.username);
    const currUserIndex = validRankItems?.findIndex(
      item => item.userId === id || item.userId2 === id
    );

    if (currUserIndex === -1) {
      return null;
    }

    return { ...validRankItems[currUserIndex], point: currUserIndex };
  }, [rankItems]);

  const winners = {
    first: rankItems?.[0] || {},
    second: rankItems?.[1] || {},
    third: rankItems?.[2] || {},
  };

  return {
    refetch,
    winners,
    isLoading,
    currentUser,
    rankItems: rankItems?.slice(3, rankItems?.length),
  };
};
