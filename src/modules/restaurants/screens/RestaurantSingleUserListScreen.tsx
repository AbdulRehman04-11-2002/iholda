import React, { useState, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useDispatch } from 'react-redux';
import Ionicons from 'react-native-vector-icons/Fontisto';
import Ionicons2 from 'react-native-vector-icons/Ionicons';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import VideoWithLoader from '../../../components/VideoWithLoader';
import useDebouncedValue from '../../../hooks/useDebounce';
import SearchRestaurant from '../../feed/components/Search/SearchRestaurant';
import { storage } from '../../../storage/storage';
import { useInfiniteQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';

const RestaurantSingleUserList = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const [searchTxt, setSearchTxt] = useState('');
  const [videoUri, setVideoUri] = useState('');
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);

  const [isModalVisible, setModalVisible] = useState(false);
  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const isFocused = useIsFocused();

  const fetchRestaurants = async ({ pageParam = 1 }) => {
    const result = storage.getString('tokensAndQueryId');
    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));
    const limit = searchTxt ? 7 : 10;
    const url =
      Api.baseUrl +
      `met/all?type=restaurant&page=${pageParam}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accessToken: accessToken,
      },
    });

    const data = await response.json();
    const isLastPage = data.data.restaurants.length === 0;

    return {
      restaurants: data.data.restaurants,
      nextPage: isLastPage ? undefined : pageParam + 1,
      pageNumber: pageParam,
    };
  };

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['restaurants', debouncedSearchTerm],
      queryFn: fetchRestaurants,
      initialPageParam: 1,
      getNextPageParam: (lastPage: any) => lastPage.nextPage ?? undefined,
    });

  useEffect(() => {
    refetch();
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const loadMore = () => {
    if (searchTxt || isFetchingNextPage || !hasNextPage) return;
    fetchNextPage();
  };

  function makePairs(arr: any) {
    let pairs = [];
    for (let i = 0; i < arr.length; i += 2) {
      if (i + 1 < arr.length) {
        pairs.push([arr[i], arr[i + 1]]);
      } else {
        pairs.push([arr[i]]);
      }
    }
    return pairs;
  }

  const renderEmptyComponent = () => (
    <Text className="text-center text-base text-black">No restaurants found</Text>
  );

  const renderItem = (item: any, index: number) => (
    <View className="flex-1 m-0.5">
      <SearchRestaurant
        name={item.name}
        averageRating={item?.averageRating}
        likeCount={item?.likeCount}
        mediaId={item?.coverImage?.mediaId}
        onPress={() => {
          dispatch(setSelectedRestaurant(item));
          navigation.navigate('RestaurentDetail', { item, singleUser: true });
        }}
        extraClass="w-full"
        index={index}
      />
    </View>
  );

  return (
    <View className="bg-white flex-1">
      <View className="px-4">
        <Header
          leftComponent={
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons2 name="chevron-back-outline" size={30} />
            </TouchableOpacity>
          }
          centerComponent={
            <View
              className="my-4 flex-1 border border-[#cecece] ml-1 mt-5 rounded-3xl px-5 flex-row items-center"
              style={Platform.OS === 'ios' ? { paddingVertical: 8 } : {}}>
              <TextInput
                value={searchTxt}
                onChangeText={setSearchTxt}
                placeholder="search"
                style={{ color: 'black' }}
                className="flex-1"
                placeholderTextColor={'#949494'}
              />
              <Icons.MagnitudeIcon color={'#969697'} />
            </View>
          }
        />
      </View>

      <View>
        {isLoading ? (
          <ActivityIndicator animating={true} size={'large'} color={'black'} />
        ) : (
          <FlatList
            contentContainerStyle={{ paddingBottom: '38%' }}
            data={data ? makePairs(data.pages.flatMap(page => page.restaurants)) : []}
            keyExtractor={(item, i) => i.toString()}
            renderItem={({ item, index }) => (
              <View>
                {Array.isArray(item) ? (
                  <View className="flex-row w-full">
                    {item[0] && renderItem(item[0], index)}
                    {item[1] && renderItem(item[1], index)}
                  </View>
                ) : (
                  renderItem(item, index)
                )}
              </View>
            )}
            ListEmptyComponent={renderEmptyComponent}
            onEndReached={loadMore}
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator animating={true} size={26} color={'black'} />
              ) : null
            }
          />
        )}
      </View>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        onRequestClose={toggleModal}
        style={{ backgroundColor: 'black' }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <View style={{ alignSelf: 'flex-end' }}>
              <TouchableOpacity
                style={{
                  marginHorizontal: 16,
                  marginVertical: 16,
                }}
                onPress={toggleModal}>
                <Ionicons name="close-a" size={20} color="black" />
              </TouchableOpacity>
            </View>
            <VideoWithLoader
              style={{ borderRadius: 6 }}
              mediaId={videoUri}
              thumbnail
              muted
              repeat={false}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default RestaurantSingleUserList;
