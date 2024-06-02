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
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useEffect, useState } from 'react';
import Api from '../../../services/Api';
import { useDispatch } from 'react-redux';
import Ionicons from 'react-native-vector-icons/Fontisto';
import Ionicons2 from 'react-native-vector-icons/Ionicons';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import VideoWithLoader from '../../../components/VideoWithLoader';
import useDebouncedValue from '../../../hooks/useDebounce';
import SearchRestaurant from '../../feed/components/Search/SearchRestaurant';
import { storage } from '../../../../App';

const RestaurantSingleUserList = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const [searchResult, setSearchResult] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTxt, setSearchTxt] = useState('');
  const [videoUri, setVideoUri] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);

  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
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
  const flatArray = (arr: any) => arr.flatMap((innerArray: any) => innerArray);
  const isFocused = useIsFocused();

  async function getData(url = '') {
    const result = storage.getString('tokensAndQueryId');
    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accessToken: accessToken,
      },
    });
    return { ...(await response.json()), status: response.status };
  }

  const search = async (specificPage?: number, loadMoreData?: boolean) => {
    if (specificPage) setPage(specificPage);
    const pageToLoad = specificPage ? specificPage : page;
    const limit = searchTxt ? 7 : 10;

    const url =
      Api.baseUrl +
      `met/all?type=restaurant&page=${pageToLoad}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    console.log('🚀 ~ search ~ url:', url);
    const res = await getData(url);
    console.log('🚀 ~ search ~ res:', res.data);
    const firstRestaurant = res.data?.restaurants[0];
    const restaurants = res.data?.restaurants;
    if (loadMoreData)
      setSearchResult((prev: any) => [
        prev[0],
        ...makePairs([...flatArray(prev.slice(1)), ...restaurants]),
      ]);
    // setSearchResult((prev: any) => [...prev, [firstRestaurant], ...restaurants]);
    else setSearchResult([[firstRestaurant], ...makePairs(restaurants.slice(1))]);
    console.log(restaurants, ';l;l;l;l;l');
    console.log(searchResult, ';l;l;l;l');
  };

  const loadMore = () => {
    if (searchTxt) return;
    search(undefined, true);
  };

  useEffect(() => {
    setSearchResult([]);
    search(1);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (isFocused) {
      search(1);
    }
  }, [isFocused]);

  const renderEmptyComponent = () => (
    <Text className="text-center text-base text-black">No restaurants found</Text>
  );

  const renderItem = (item: any, index: number) => (
    <View className="flex-1 m-1">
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

      <View style={{ height: 20 }} />

      <View>
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={searchResult}
            keyExtractor={(item, i) => i.toString()}
            ListFooterComponent={() => <View style={{ height: 200 }} />}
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
