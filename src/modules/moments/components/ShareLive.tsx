import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList, Share } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import { useShareLiveMutation } from '../../../services/golive/golive.mutation';
import { createLiveShareMessage } from '../../../utils/deepLinks';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  channelName: string;
}

export const ShareLive = ({ isVisible, setIsVisible }: Props) => {
  const { user } = useSelector(userSelector);
  const [searchText, setSearchText] = useState('');
  const { streamType } = useSelector((state: any) => state.goLive);

  const followersQuery = useUserFollowersQuery(user?._id, isVisible);
  const userList = followersQuery.data?.data?.users ?? [];
  const filteredUserList = userList.filter((u: { userName: string }) =>
    u.userName.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = useCallback(({ item: e }: any) => <ShareBtn e={e} />, []);

  const shareLink = async () => {
    const normalizedChannelName = String(channelName ?? '').trim();
    if (!normalizedChannelName) return;

    const normalizedStreamType = streamType === 'sell' ? 'sell' : 'casual';

    try {
      const result = await Share.share({
        message: createLiveShareMessage({
          channelName: normalizedChannelName,
          streamType: normalizedStreamType,
        }),
      });
      
      // Handle the result properly
      if (result.action === Share.sharedAction) {
        // Successfully shared
      } else if (result.action === Share.dismissedAction) {
        // Share was dismissed
      }
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Share error:', error);
      }
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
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

          {filteredUserList?.length === 0 ? (
            <Text className="text-center text-[#000] font-medium mt-4">No users found</Text>
          ) : (
            <FlatList
              data={filteredUserList}
              showsVerticalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderItem}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130 }}
            />
          )}
        </View>

        <View className="absolute bg-white w-full p-2 rounded-tr-xl rounded-tl-xl">
          <Text className="text-center font-bold pb-4 pt-2">Share to</Text>
          <View className="flex-row items-center justify-between p-4">
            <TouchableOpacity onPress={() => shareLink()}>
              <SimpleLineIcons name="share" size={25} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <FontAwesome name="whatsapp" size={30} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <Ionicons name="logo-tiktok" size={30} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <AntDesign name="instagram" size={30} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <MaterialCommunityIcons name="snapchat" size={30} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <MaterialCommunityIcons name="facebook" size={30} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareLink()}>
              <AntDesign name="twitter" size={30} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ShareBtn = ({ e }: any) => {
  const { channelName } = useSelector((state: any) => state.goLive);
  const [shared, setShared] = useState(false);
  const shareLiveMutation = useShareLiveMutation();
  const shareUserLive = async (id: string) => {
    try {
      const response: any = await shareLiveMutation.mutateAsync({ channelName, receiver: id });
      setShared(true);
      console.log('Live shared successfully:', response);
    } catch (error) {
      console.log('Error sharing live:', error);
    }
  };
  return (
    <TouchableOpacity className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-2">
      <View className="flex-row items-center">
        <Image
          source={{
            uri:
              e?.photo ||
              'https://www.bsn.eu/wp-content/uploads/2016/12/user-icon-image-placeholder.jpg',
          }}
          className="h-[46px] w-[46px] rounded-full ml-1"
          resizeMode="cover"
        />
        <Text className="text-[#000] font-medium text-[18px] tracking-[0.2px] ml-4">
          {e?.userName}
        </Text>
      </View>
      <TouchableOpacity
        disabled={shared}
        className="bg-[#00A423] rounded-md w-[77px] justify-center items-center py-1"
        onPress={() => shareUserLive(e?._id)}
      >
        <Text className="text-white text-[11.2px]">{shared ? 'Shared' : 'Share'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};
