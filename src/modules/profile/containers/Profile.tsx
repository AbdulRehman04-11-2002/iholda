import {View} from 'react-native';
import Animated from 'react-native-reanimated';

import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import {useQuery} from 'react-query';
import Api from '../../../services/Api';
import {useEffect, useState} from 'react';
import {UserMoment} from '../types';
import {useSelector} from 'react-redux';
import {userSelector} from '../../../store/auth/userSelectors';

interface Props {
  followers: string;
  impression: string;
  metPeople: string;
  onPressMet?: any;
  metsUserId?: string;
  userName?: string;
  description: string;
  otherUser?: boolean;
  // isBookmark?: boolean;
}

const Profile = ({
  followers = '100k',
  impression = '190k',
  metPeople = '19 people',
  metsUserId,
  onPressMet,
  userName,
  description,
  otherUser,
}: // isBookmark = false
Props) => {
  const [data, setData] = useState<{data: {data: UserMoment[]}}>();
  const [activeIndex, setActiveIndex] = useState(0);
  // const [isBookmark, setIsBookmark] = useState(false);
  const {user} = useSelector(userSelector);
  const getMets = async (getBookmarks: number) => {
    if (getBookmarks === 1) return;
    // if (getBookmarks === 2) setIsBookmark(true);
    try {
      setActiveIndex(getBookmarks);
      setData({data: {data: []}});
      const response = await fetch(
        `${Api.baseUrl}${getBookmarks ? 'user/bookmarks' : 'met'}?${
          metsUserId ? `userId=${metsUserId}` : ''
        }`,
        {
          method: 'GET',
          headers: Api._getAuthorization(Api.token),
        },
      );
      if (response.status !== 200) return;

      const data = await response.json();
      console.log(
        getBookmarks === 2 ? {data: {data: data?.data?.posts}} : data,
      );

      setData(getBookmarks === 2 ? {data: {data: data?.data?.posts}} : data);
    } catch (error) {
      console.log('🚀 ~ getRatings ~ error:', error);
    }
  };

  useEffect(() => {
    getMets(0);
  }, []);

  return (
    <Animated.FlatList
      key={0}
      numColumns={3}
      windowSize={3}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      className={'flex-1 z-40 bg-white'}
      data={data?.data?.data}
      ListHeaderComponent={
        <>
          <ProfileDescriptionAndStats
            userName={userName}
            userId={metsUserId}
            followers={followers}
            impression={impression}
            metPeople={metPeople}
            description={description}
          />
          <View className="border-[0.5px] border-black-o-10" />
          {!otherUser ? (
            <ProfilePostTabs
              activeIndex={activeIndex}
              onPressTabItem={i => getMets(i)}
            />
          ) : (
            <View className="h-5" />
          )}
        </>
      }
      renderItem={({item, index}) => (
        <ProfilePostItem
          sendData={activeIndex === 2}
          user={user ?? null}
          onPress={onPressMet}
          item={item}
          index={index}
        />
      )}
    />
  );
};
export default Profile;
