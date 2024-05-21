import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import Icons from '../../../components/Icons';
import Api from '../../../services/Api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { PROFILE_PLACEHOLDER_IMG } from '../../../utils/constants';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';

const PlasticRescue = () => {
  const navigation: any = useNavigation();
  const { user } = useSelector(userSelector);
  const [data, setData] = useState<any>([]);
  console.log('🚀 ~ PlasticRescue ~ data:', data?.length);
  const [allTimeRescued, setAllTimeRescued] = useState(0);
  const [thisWeekRescued, setThisWeekRescued] = useState(0);
  const { user2 }: any = useRoute()?.params || {};
  const [buttonDisabled, setButtonDisabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchData(currentPage, 10);
    if (user2?._id) {
      setButtonDisabled(true);
    } else {
      setButtonDisabled(false);
    }
  }, [user2, user]);

  const fetchData = async (page: any, itemsPerPage: any, isRefreshing = false) => {
    // if (loading) return;

    setLoading(true);
    if (isRefreshing) setRefreshing(true);

    try {
      const response: any = await Api.getPlasticRescued(
        user2 ? user2?._id : user?._id,
        page,
        itemsPerPage
      );
      const newData = response?.data?.plastics || [];
      const newAllTimeRescued = response?.data?.allTimeRescued || 0;
      const newThisWeekRescued = response?.data?.thisWeekRescued || 0;

      if (isRefreshing) {
        setData(newData);
      } else {
        setData((prevData: any) => [...prevData, ...newData]);
      }

      setAllTimeRescued(newAllTimeRescued);
      setThisWeekRescued(newThisWeekRescued);
      setHasMore(newData.length === itemsPerPage); // Assuming that if the returned data length is less than itemsPerPage, there are no more items to fetch
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setCurrentPage(prevPage => prevPage + 1);
      fetchData(currentPage + 1, 10);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    fetchData(1, 10, true);
  };

  const getPlasticCounts = (plastics: any) => {
    let count = 0;
    for (let i = 0; i < plastics.length; i++) {
      count += plastics[i].quantity;
    }
    return count;
  };

  const handleBottlePress = (data: any) => {
    navigation.navigate('PlasticConfirmation', {
      plasticId: data?._id,
      plastics: data?.plastics,
      data: data,
    });
  };

  const getDate = (date: any) => {
    const originalDate = new Date(date);
    const day = originalDate.getUTCDate();
    const month = originalDate.getUTCMonth() + 1; // Months are zero-based, so add 1
    const year = originalDate.getUTCFullYear();
    return `${day}/${month}/${year}`;
  };

  // useEffect(() => {
  //   const backAction = () => {
  //       navigation.goBack();
  //       return true;
  //   };

  //   const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

  //   return () => backHandler.remove();
  // }, []);

  // useEffect(() => {
  //   socketService.emit('getUpcomingPlastics', {
  //     userId: user?._id,
  //   });

  //   socketService.on(`getUpcomingPlastics/${user?._id}`, onUpcomingPlastics);
  //   socketService.on(`newPlastic/${user?._id}`, onNewPlastic);

  //   return () => {
  //     socketService.removeListener(
  //       `getUpcomingPlastics/${user?._id}`,
  //       onUpcomingPlastics,
  //     );
  //     socketService.removeListener(`newPlastic/${user?._id}`, onNewPlastic);
  //   };
  // }, []);

  const renderEmptyContainer = () => {
    return (
      <View className={`justify-center items-center h-screen`}>
        {loading ? (
          <ActivityIndicator size="large" className="mb-[100%]" />
        ) : (
          <Text className={`${text({ type: 'b18' })} font-[800] text-black mb-[100%]`}>
            No Plastics Found!
          </Text>
        )}
      </View>
    );
  };
  return (
    <View className="flex-1 bg-white px-6">
      <Header
        onPressLeft={navigation.goBack}
        leftComponent={<Icons.CrossIcon />}
        title="Plastic Rescue"
        onPressBackIcon={() => navigation.goBack()}
      />

      <View style={{ height: 70 }} />

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginBottom: 50,
          paddingHorizontal: 10,
        }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: 'black',
            borderRadius: 10,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 10,
            paddingHorizontal: 5,
          }}>
          <Text style={{ fontSize: 18, color: 'black' }}>This Week</Text>
          <Text style={{ fontSize: 21, color: '#595959', fontWeight: '800' }}>
            {thisWeekRescued}
          </Text>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: 'black',
            borderRadius: 10,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 10,
            paddingHorizontal: 5,
          }}>
          <Text style={{ fontSize: 18, color: 'black' }}>All time</Text>
          <Text style={{ fontSize: 21, color: '#595959', fontWeight: '800' }}>
            {allTimeRescued}
          </Text>
        </View>
      </View>

      <Text className={text({ type: 'r15', class: 'mb-5' })}>Past rescues</Text>

      <FlatList
        data={data}
        keyExtractor={el => el._id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyContainer}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => handleBottlePress(item)}
            disabled={buttonDisabled}
            style={{
              backgroundColor: '#f8f8f8',
              paddingVertical: 15,
              paddingHorizontal: 20,
              borderRadius: 15,
              flexDirection: 'row',
              marginBottom: 10,
              alignItems: 'center',
            }}>
            <Image
              style={{ height: 45, width: 45, borderRadius: 50 }}
              source={{
                uri: item?.user?.photo?.mediaId
                  ? getImageLink(item.user?.photo?.mediaId)
                  : PROFILE_PLACEHOLDER_IMG,
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                flexShrink: 1,
                alignItems: 'center',
              }}>
              <Text
                className={text({
                  type: 'r15',
                  class: 'ml-4 flex-1 font-Medium',
                })}
                style={{ color: '#595959' }}>
                {!!item?.isDelivered ? getDate(item?.deliveryDate) : 'pending'}
              </Text>
              <Text className={text({ type: 'r15', class: 'ml-4' })}>
                {getPlasticCounts(item.plastics)}x
              </Text>
              <Image
                style={{ height: 35, width: 30 }}
                resizeMode="contain"
                source={require('../../../../assets/images/bottle.png')}
              />
            </View>
          </TouchableOpacity>
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={() => loading && <ActivityIndicator size="large" />}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </View>
  );
};

export default PlasticRescue;
