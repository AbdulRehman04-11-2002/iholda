import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View, Pressable, FlatList, Image } from 'react-native';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { SendRequestModal } from './SendRequestModal';
const LiveRequest = ({ isVisibleLiveRequest, setIsVisibleLiveRequest }: any) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLiveRequest, setIsLiveRequest] = React.useState(false);

  const renderItem = useCallback(
    ({ item: e }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-2 mt-4 items-center justify-between pr-4">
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
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="bg-[#eeeeee] rounded-md w-[77px] justify-center items-center py-1"
            onPress={() => setIsVisible(true)}>
            <Text className="text-black text-[11.2px]">Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-[#00A423] rounded-md w-[77px] justify-center items-center py-1"
            onPress={() => setIsVisible(true)}>
            <Text className="text-white text-[11.2px]">Accept</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ),
    []
  );
  return (
    <Modal
      isVisible={isVisibleLiveRequest}
      //   onBackdropPress={() => setIsVisible(false)}
      //   onBackButtonPress={() => setIsVisible(false)}
      className="justify-end m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row items-center w-full">
            <Pressable onPress={() => setIsVisibleLiveRequest(false)} className="">
              <Icons.CrossIcon />
            </Pressable>
            <Text className="w-1/2 text-center ml-16 text-[#585859] text-[15px] tracking-[0.2px] font-bold">
              Live request
            </Text>
          </View>
          {isLiveRequest ? (
            <View className="mt-10">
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
          ) : (
            <View className="justify-center items-center h-screen">
              <Image source={require('../../../../assets/images/live-request.png')} />
              <Text className="text-black text-[15px] tracking-[0.2px]">
                You currently have no request
              </Text>
              <TouchableOpacity
                className="mt-40 bg-black rounded-full w-[174px] justify-center items-center py-[11px]"
                onPress={() => setIsVisible(true)}>
                <Text className="text-white text-[13px]">Send Invite</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      <SendRequestModal
        setIsLiveRequest={setIsVisibleLiveRequest}
        isVisible={isVisible}
        setIsVisible={setIsVisible}
      />
    </Modal>
  );
};

export default LiveRequest;
