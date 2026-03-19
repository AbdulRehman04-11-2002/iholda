import React, { useEffect, useRef } from 'react';
import { FlatList, Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

import Icons from '../../../components/Icons';
import { SendRequestModal } from './SendRequestModal';

type LiveRequestProps = {
  isVisibleLiveRequest: boolean;
  setIsVisibleLiveRequest: (value: boolean) => void;
  pendingRequests?: any[];
  streamViewers?: any[];
  onRefreshPendingRequests?: () => void;
  onAcceptCohostRequest?: (senderId: string) => void;
  onRejectCohostRequest?: (senderId: string) => Promise<void> | void;
  onFetchStreamViewers?: (search?: string) => void;
  onInviteViewerAsCohost?: (receiverId: string) => void;
};

const LiveRequest = ({
  isVisibleLiveRequest,
  setIsVisibleLiveRequest,
  pendingRequests = [],
  streamViewers = [],
  onRefreshPendingRequests,
  onAcceptCohostRequest,
  onRejectCohostRequest,
  onFetchStreamViewers,
  onInviteViewerAsCohost,
}: LiveRequestProps) => {
  const [isInviteModalVisible, setInviteModalVisible] = React.useState(false);

  const onRefreshRef = useRef(onRefreshPendingRequests);
  onRefreshRef.current = onRefreshPendingRequests;

  useEffect(() => {
    if (!isVisibleLiveRequest) {
      setInviteModalVisible(false);
      return;
    }
    onRefreshRef.current?.();
  }, [isVisibleLiveRequest]);

  const hasPendingRequests = pendingRequests.length > 0;

  return (
    <Modal 
      isVisible={isVisibleLiveRequest} 
      onBackdropPress={() => setIsVisibleLiveRequest(false)}
      onBackButtonPress={() => setIsVisibleLiveRequest(false)}
      backdropOpacity={0.5}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      avoidKeyboard={true}
      statusBarTranslucent={true}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={300}
      animationOutTiming={300}
      backdropTransitionInTiming={300}
      backdropTransitionOutTiming={300}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0" pointerEvents="box-none">
        <View className="bg-white w-full py-[20px] px-[10px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]" pointerEvents="auto">
          <View className="flex-row items-center w-full">
            <Pressable onPress={() => setIsVisibleLiveRequest(false)}>
              <Icons.CrossIcon />
            </Pressable>
            <Text className="w-1/2 text-center ml-16 text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Live request
            </Text>
          </View>

          {hasPendingRequests ? (
            <View className="mt-10">
              <FlatList
                data={pendingRequests}
                keyExtractor={(item: any, index) => String(item?._id ?? index)}
                showsVerticalScrollIndicator={false}
                onEndReachedThreshold={0.7}
                contentContainerStyle={{ paddingBottom: 130 }}
                renderItem={({ item }) => (
                  <TouchableOpacity className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-1 mt-4 items-center justify-between">
                    <View className="flex-row items-center">
                      <Image
                        source={item?.photo ? { uri: item.photo } : undefined}
                        className="h-[46px] w-[46px] rounded-full ml-2 bg-[#d4d4d8]"
                        resizeMode="cover"
                      />
                      <Text className="text-[#000] font-medium text-[18px] tracking-[0.2px] ml-4">
                        {item?.userName}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <TouchableOpacity
                        className="bg-[#eeeeee] rounded-md w-[96px] h-[36px] justify-center items-center"
                        onPress={() => onRejectCohostRequest?.(item?._id)}
                      >
                        <Text className="text-black text-[13px] font-semibold">Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="bg-[#00A423] rounded-md w-[96px] h-[36px] justify-center items-center"
                        onPress={() => onAcceptCohostRequest?.(item?._id)}
                      >
                        <Text className="text-white text-[13px] font-semibold">Accept</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                )}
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
                onPress={() => setInviteModalVisible(true)}
              >
                <Text className="text-white text-[13px]">Send Invite</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <SendRequestModal
        isVisible={isInviteModalVisible}
        setIsVisible={setInviteModalVisible}
        setIsVisibleLiveRequest={setIsVisibleLiveRequest}
        viewers={streamViewers}
        onSearchViewers={onFetchStreamViewers}
        onInviteViewer={onInviteViewerAsCohost}
      />
    </Modal>
  );
};

export default LiveRequest;
