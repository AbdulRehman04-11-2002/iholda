import React, { useCallback, useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Api from '../../../services/Api';
import { useInfiniteQuery, useQuery } from 'react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import JoinLiveModal from './JoinLiveModal';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import Icons from '../../../components/Icons';
import { setSendRequestList, setUserList } from '../../../store/golive';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setIsLiveRequest?: any;
  setIsVisibleLiveRequest?: any;
}

export const SendRequestModal = ({
  isVisible,
  setIsVisible,
  setIsLiveRequest,
  setIsVisibleLiveRequest,
}: Props) => {
  const [searchText, setSearchText] = useState('');
  const [isJoinLiveModal, setIsJoinLiveModal] = useState(false);
  const [sendInvite, setSendInvite] = useState(false);
  console.log('🚀 ~ SendRequestModal ~ sendInvite:', sendInvite);
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { channelName } = useSelector((state: any) => state.goLive);

  const [sentStatus, setSentStatus] = useState<number[]>([]); // Array to track sent status for each item
  const { user } = useSelector(userSelector);
  const { sendRequestList } = useSelector((state: any) => state.goLive);
  const { userList } = useSelector((state: any) => state.goLive);
  const dispatch = useDispatch();

  const invitCohost = async (receiver: any) => {
    try {
      const response: any = await Api.invitCoHost({ channelName, receiver });
      console.log('🚀 ~ invitCohost ~ response:', response);
      if (response?.statusCode === 200) {
        const updatedUserList = userList?.map((user: any) => {
          return user?._id === receiver ? { ...user, isInvited: true } : user;
        });
        dispatch(setUserList(updatedUserList));
      }
      dispatch(setSendRequestList(receiver));
    } catch (error) {
      console.log('🚀 ~ invitCohost ~ error:', error);
    }
  };

  useEffect(() => {
    const idExists = userList.some((user: any) => sendRequestList.includes(user._id));
    console.log('🚀 ~ useEffect ~ idExists:', idExists);
    setSendInvite(idExists);
  }, []);
  const renderItem = useCallback(
    ({ item: e, index }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            source={{ uri: getImageLink(e?.photo?.mediaId) }}
            className="h-[46px] w-[46px] rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] text-[18px] tracking-[0.2px] font-medium ml-4">
            {e?.userName}
          </Text>
        </View>
        <TouchableOpacity
          disabled={e?.isInvited}
          className={`${
            e?.isInvited ? 'bg-[#E2E2E2]' : 'bg-[#00A423]'
          } rounded-md w-[77px] justify-center items-center py-1`}
          onPress={() => invitCohost(e?._id)}>
          <Text className={`${e?.isInvited ? 'text-black' : 'text-white'}`}>
            {e?.isInvited ? 'Sent' : 'Invite'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    ),
    []
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => {
        setIsVisible(false);
        setIsVisibleLiveRequest(false);
      }}
      onBackButtonPress={() => {
        setIsVisible(false);
        setIsVisibleLiveRequest(false);
      }}
      className="justify-end m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity
              onPress={() => {
                setIsVisible(false);
                setIsVisibleLiveRequest(false);
              }}>
              <Icons.CrossIcon color="#000" />
            </TouchableOpacity>
            <Text className="text-[15px] font-bold text-black leading-[16] tracking-[0.2]">
              Send request
            </Text>
            <View />
          </View>

          <View className="my-4">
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
            data={userList}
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
