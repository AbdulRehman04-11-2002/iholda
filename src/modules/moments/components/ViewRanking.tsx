import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Api from '../../../services/Api';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ViewRanking = ({ isVisible, setIsVisible }: Props) => {
  const renderItem = useCallback(
    ({ item: e }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="flex-row py-3 rounded-lg mt-2 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            source={require('../../../../assets/images/CommentUserAvatar.png')}
            className="h-10 w-10 rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] font-medium text-[15.29px] ml-2">Esther Howard</Text>
          <View className="bg-yellow-400 rounded-full w-4 h-4 ml-2 items-center justify-center">
            <Text className="text-[#494949] font-medium text-[10px]">1</Text>
          </View>
        </View>
        <View className="flex-row items-center">
          <Image className="w-4 h-5" source={require('../../../../assets/images/apple.png')} />
          <Text className="text-[#494949] font-bold ml-2">123</Text>
        </View>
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
          <View className="flex-row justify-center items-center">
            <Text className="text-[14px] font-bold text-black">Viewer ranking</Text>
            <View />
          </View>

          <View className="my-4 h-[1px] bg-gray-300" />
          <FlatList
            data={[1, 2, 3, 4, 5]}
            keyExtractor={(_, index) => index.toLocaleString()}
            renderItem={renderItem}
            //   onEndReached={() => hasNextPage && fetchNextPage()}
            onEndReachedThreshold={0.7}
            //   ListFooterComponent={() =>
            //     isFetchingNextPage ? (
            //       <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
            //     ) : null
            //   }
          />
        </View>
      </View>
    </Modal>
  );
};
