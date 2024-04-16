import { ActivityIndicator, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import ProfileDescriptionAndStats from '../components/ProfileDescriptionAndStats';
import ProfilePostItem from '../components/ProfilePostItem';
import ProfilePostTabs from '../components/ProfilePostTabs';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { useEffect, useState } from 'react';
import { UserMoment } from '../types';
import { useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { useIsFocused } from '@react-navigation/native';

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
  console.log('🚀 ~ otherUser:', otherUser);
  const [data, setData] = useState<{ data: { data: UserMoment[] } }>();
  const tokenSelector = useSelector(tokensSelector);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // const [itemIndex, setItemIndex] = useState(false);
  const { user } = useSelector(userSelector);
  const isFocused = useIsFocused();

  const getMets = async (selectedIndex: number) => {
    const isMe = (id: string) => id === user?._id;
    if (!isMe(metsUserId) && selectedIndex === 2) {
      return; // Exit the function or you might choose a default tab here, e.g., setActiveIndex(0);
    }
    setIsLoading(true);
    const shouldGetPost = selectedIndex === 0;
    const shouldGetMet = selectedIndex === 1;
    const shouldGetBookmark = selectedIndex === 2;
    const userId = metsUserId ? `?userId=${metsUserId}` : '';
    try {
      setActiveIndex(selectedIndex);
      setData({ data: { data: [] } });
      const metEndpoint = `met${userId}`;
      const bookmarkEndpoint = `user/bookmarks`;
      const postEndpoint = `post/user/${metsUserId}`;

      let endpoint = shouldGetPost ? postEndpoint : shouldGetMet ? metEndpoint : bookmarkEndpoint;
      console.log('🚀 ~ getMets ~ endpoint:', endpoint);

      const response = await fetch(`${Api.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: Api._getAuthorization(tokenSelector.token),
      });
      if (response.status !== 200) return;

      const data = await response.json();
      console.log('🚀 ~ getMets ~ data:', data);
      // console.log(selectedIndex === 2 ? { data: { data: data?.data?.posts } } : data);
      const postdata: any = [];

      if (shouldGetPost) {
        data?.data?.result?.posts?.forEach((element: any) => {
          if (!element?.met) postdata.push(element);
        });
      }

      setData(
        shouldGetBookmark
          ? { data: { data: data?.data?.posts } }
          : shouldGetPost
          ? { data: { data: postdata } }
          : data
      );
    } catch (error) {
      console.log('🚀 ~ getRatings ~ error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderEmptyComponent = () => {
    let message = '';
    switch (activeIndex) {
      case 0:
        message = 'This user has not created any posts.';
        break;
      case 1:
        message = 'This user has not shared any moments.';
        break;
      case 2:
        message = 'This user has no bookmarks.';
        break;
      default:
        message = 'No content available.';
        break;
    }

    if (isLoading) {
      return (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
          <ActivityIndicator size="large" color="black" />
        </View>
      );
    }
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
        <Text>{message}</Text>
      </View>
    );
  };

  useEffect(() => {
    if (isFocused) getMets(activeIndex ? activeIndex : 0);
  }, [isFocused]);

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
            activeIndex={activeIndex}
            description={description}
          />
          <View className="border-[0.5px] border-black-o-10" />
          <ProfilePostTabs
            activeIndex={activeIndex}
            onPressTabItem={i => {
              if (i !== activeIndex) getMets(i);
            }}
          />
        </>
      }
      ListEmptyComponent={renderEmptyComponent}
      renderItem={({ item, index }) => (
        <ProfilePostItem
          activeIndex={activeIndex}
          sendData={activeIndex === 0 || activeIndex === 2}
          //@ts-ignore
          user={!otherUser ? user : { _id: metsUserId }}
          onPress={onPressMet}
          item={item}
          index={index}
        />
      )}
    />
  );
};
export default Profile;
