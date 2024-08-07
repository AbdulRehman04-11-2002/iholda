import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Api from '../../../services/Api';
import { useInfiniteQuery, useQuery } from 'react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ShareLive = ({ isVisible, setIsVisible }: Props) => {
  const [searchText, setSearchText] = useState('');

  const renderItem = useCallback(
    ({ item: e }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            source={require('../../../../assets/images/CommentUserAvatar.png')}
            className="h-[46px] w-[46px] rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] font-medium text-[18px] tracking-[0.2px] ml-4">
            username
          </Text>
        </View>
        <TouchableOpacity
          className="bg-[#00A423] rounded-md w-[77px] justify-center items-center py-1"
          onPress={() => setIsVisible(true)}>
          <Text className="text-white text-[11.2px]">Share</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    ),
    []
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      className="justify-end m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#585859] text-[15px] tracking-[0.2px] font-bold">
              Share Live
            </Text>
            <View />
          </View>

          <View className="my-8">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search user"
              customInputClass="text-black py-2"
            />
          </View>
          <FlatList
            data={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}
            showsVerticalScrollIndicator={false}
            keyExtractor={(_, index) => index.toLocaleString()}
            renderItem={renderItem}
            //   onEndReached={() => hasNextPage && fetchNextPage()}
            onEndReachedThreshold={0.7}
            contentContainerStyle={{ paddingBottom: 130 }}
            //   ListFooterComponent={() =>
            //     isFetchingNextPage ? (
            //       <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
            //     ) : null
            //   }
          />
        </View>
        <View className="absolute bg-white w-full p-2 rounded-tr-xl rounded-tl-xl">
          <Text className="text-center font-bold pb-4 pt-2">Share to</Text>
          <View className="flex-row items-center justify-between p-4">
            <SimpleLineIcons name="share" size={30} />
            <FontAwesome name="whatsapp" size={40} />
            <Ionicons name="logo-tiktok" size={40} />
            <AntDesign name="instagram" size={40} />
            <MaterialCommunityIcons name="snapchat" size={40} />
            <MaterialCommunityIcons name="facebook" size={40} />
            <AntDesign name="twitter" size={40} />
          </View>
        </View>
      </View>
    </Modal>
  );
};
