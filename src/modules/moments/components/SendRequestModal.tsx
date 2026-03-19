import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

import Input from '../../../components/Input';
import Icons from '../../../components/Icons';
import colors from '../../../theme/colors';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setIsLiveRequest?: (value: boolean) => void;
  setIsVisibleLiveRequest?: (value: boolean) => void;
  viewers?: any[];
  onSearchViewers?: (search?: string) => void;
  onInviteViewer?: (viewerId: string) => void;
}

export const SendRequestModal = ({
  isVisible,
  setIsVisible,
  setIsVisibleLiveRequest,
  viewers = [],
  onSearchViewers,
  onInviteViewer,
}: Props) => {
  const [searchText, setSearchText] = useState('');

  const onSearchViewersRef = useRef(onSearchViewers);
  onSearchViewersRef.current = onSearchViewers;

  useEffect(() => {
    if (!isVisible) {
      setSearchText('');
      return;
    }
    const timer = setTimeout(() => {
      onSearchViewersRef.current?.(searchText.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [isVisible, searchText]);

  const closeSendModal = useCallback(() => {
    setSearchText('');
    setIsVisible(false);
    // Don't close parent modal - let user stay in LiveRequestModal
  }, [setIsVisible]);

  const filteredViewers = useMemo(() => {
    if (!searchText.trim()) return viewers;
    const query = searchText.trim().toLowerCase();
    return viewers.filter((item: any) => String(item?.userName ?? '').toLowerCase().includes(query));
  }, [searchText, viewers]);

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={closeSendModal}
      onBackButtonPress={closeSendModal}
      onModalHide={() => {
        // Ensure cleanup after modal closes
        setSearchText('');
      }}
      backdropOpacity={0.5}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      avoidKeyboard={true}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={300}
      animationOutTiming={300}
      backdropTransitionInTiming={300}
      backdropTransitionOutTiming={300}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0" pointerEvents="box-none">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]" pointerEvents="auto">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={closeSendModal}>
              <Icons.CrossIcon color="#000" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Send request
            </Text>
            <View />
          </View>

          <View className="my-4">
            <Input
              style={{ backgroundColor: '#f4f4f4', paddingRight: 50, color: 'black' }}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search user"
              customInputClass="text-black py-2"
            />
          </View>

          <FlatList
            data={filteredViewers}
            keyExtractor={(item, index) => item?._id ?? String(index)}
            onEndReachedThreshold={0.7}
            renderItem={({ item }) => {
              const invited = Boolean(item?.isInvited);
              return (
                <TouchableOpacity className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
                  <View className="flex-row items-center">
                    <Image
                      source={item?.photo ? { uri: item.photo } : undefined}
                      className="h-[46px] w-[46px] rounded-full ml-2 bg-[#d4d4d8]"
                      resizeMode="cover"
                    />
                    <Text className="text-[#000] text-[18px] tracking-[0.2px] font-medium ml-4">
                      {item?.userName}
                    </Text>
                  </View>
                  <TouchableOpacity
                    disabled={invited}
                    className={`${
                      invited ? 'bg-[#E2E2E2]' : 'bg-[#00A423]'
                    } rounded-md w-[96px] h-[38px] justify-center items-center`}
                    onPress={() => {
                      if (item?._id) {
                        onInviteViewer?.(item._id);
                      }
                    }}
                  >
                    <Text
                      className={`${invited ? 'text-black' : 'text-white'} text-[14px] font-semibold`}
                    >
                      {invited ? 'Sent' : 'Invite'}
                    </Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center mt-10">
                <Text className="text-[#999] text-[16px] tracking-[0.2px]">
                  No viewers on your live yet
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
};
