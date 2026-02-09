import React, { useCallback, useEffect } from 'react';
import { Text, TouchableOpacity, View, Pressable, FlatList, Image } from 'react-native';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { SendRequestModal } from './SendRequestModal';
import { useSelector } from 'react-redux';
import { getImageLink } from '../helpers/imageHelpers';
import socketService from '../../../services/client/Socket';
import { userSelector } from '../../../store/auth/userSelectors';
import { useRejectLiveRequestMutation } from '../../../services/golive/golive.mutation';
import { SOCKET_EVENTS } from '../../../services/socket/events';
const LiveRequest = ({ isVisibleLiveRequest, setIsVisibleLiveRequest }: any) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLiveRequest, setIsLiveRequest] = React.useState(false);
  const [pendingRequest, setPendingRequest] = React.useState<any>([]);
  const rejectRequestMutation = useRejectLiveRequestMutation();
  const { user }: any = useSelector(userSelector);
  const { channelName } = useSelector((state: any) => state.goLive);

  useEffect(() => {
    return socketService.on(SOCKET_EVENTS.GET_PENDING_REQUESTS, handlePendingRequests);
  }, []);

  const handlePendingRequests = (data: any) => {
    console.log(data?.pendingRequests, 'pendingReqss');
    if (data?.pendingRequests?.length > 0) {
      setPendingRequest(data?.pendingRequests || []);
      setIsLiveRequest(true);
    } else {
      setIsLiveRequest(false);
    }
  };

  const acceptRequestUser = async (id: string) => {
    const sender = id;

    try {
      socketService.emit(SOCKET_EVENTS.ACCEPT_REQUEST, {
        channelName: channelName,
        sender: sender,
        userId: user?._id,
      });
      setPendingRequest((prevState: any[]) =>
        prevState.filter((request: any) => request._id !== sender)
      );
    } catch (error) {
      console.log('🚀 ~ acceptRequestUser ~ error:', error);
    }
  };
  const rejectRequestUser = async (id: string) => {
    const sender = id;
    try {
      const response = await rejectRequestMutation.mutateAsync({ channelName, sender });
      console.log('🚀 ~ rejectRequestUser ~ response:', response);
      // Remove the accepted request from state
      setPendingRequest((prevState: any[]) =>
        prevState.filter((request: any) => request._id !== sender)
      );
    } catch (error) {
      console.log('🚀 ~ rejectRequestUser ~ error:', error);
    }
  };

  const renderItem = useCallback(
    ({ item: e }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-1 mt-4 items-center justify-between"
      >
        <View className="flex-row items-center">
          <Image
            source={{ uri: e?.photo }}
            className="h-[46px] w-[46px] rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] font-medium text-[18px] tracking-[0.2px] ml-4">
            {e?.userName}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="bg-[#eeeeee] rounded-md w-[77px] justify-center items-center py-1"
            onPress={() => rejectRequestUser(e?._id)}
          >
            <Text className="text-black text-[11.2px]">Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-[#00A423] rounded-md w-[77px] justify-center items-center py-1"
            onPress={() => acceptRequestUser(e?._id)}
          >
            <Text className="text-white text-[11.2px]">Accept</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ),
    [isVisibleLiveRequest]
  );

  useEffect(() => {
    getAllPendingRequest();
  }, [isVisibleLiveRequest]);

  const getAllPendingRequest = async () => {
    try {
      socketService.emit(SOCKET_EVENTS.GET_PENDING_REQUESTS, {
        channelName: channelName,
        userId: user?._id,
      });
      // console.log('🚀 ~ getAllPendingRequest ~ response:', response?.data?.pendingRequests);
    } catch (error) {
      // console.log('🚀 ~ getAllPendingRequest ~ error:', error);
    }
  };
  return (
    <Modal
      isVisible={isVisibleLiveRequest}
      //   onBackdropPress={() => setIsVisible(false)}
      //   onBackButtonPress={() => setIsVisible(false)}
      className="justify-end m-0"
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full py-[20px]  px-[10px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row items-center w-full">
            <Pressable onPress={() => setIsVisibleLiveRequest(false)} className="">
              <Icons.CrossIcon />
            </Pressable>
            <Text className="w-1/2 text-center ml-16 text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Live request
            </Text>
          </View>
          {isLiveRequest ? (
            <View className="mt-10">
              <FlatList
                data={pendingRequest}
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
                onPress={() => setIsVisible(true)}
              >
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
        setIsVisibleLiveRequest={setIsVisibleLiveRequest}
      />
    </Modal>
  );
};

export default LiveRequest;
