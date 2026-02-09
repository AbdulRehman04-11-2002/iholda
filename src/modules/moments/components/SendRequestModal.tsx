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
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import JoinLiveModal from './JoinLiveModal';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import Icons from '../../../components/Icons';
import { setSendRequestList } from '../../../store/golive';
import socketService from '../../../services/client/Socket';
import { SOCKET_EVENTS } from '../../../services/socket/events';
import { buildGetStreamViewersPayload } from '../../../services/socket/live';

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
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { channelName } = useSelector((state: any) => state.goLive);

  // CORRECTION: Explicitly type the state and initialize it
  const [receiverName, setReceiver] = useState<string | undefined>(undefined);

  const [sentStatus, setSentStatus] = useState<number[]>([]);
  const { user } = useSelector(userSelector);
  const [viewers, setViewers] = useState<any[]>([]);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { sendRequestList } = useSelector((state: any) => state.goLive);
  const dispatch = useDispatch();

  // Debounce searchText to avoid emitting on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const invitCohost = async (receiver: string) => {
    // CORRECTION: Directly set the receiver as a string
    setReceiver(receiver);

    try {
      socketService.emit(SOCKET_EVENTS.INVITE_COHOST, {
        channelName: channelName,
        userId: user?._id,
        receiver: receiver,
      });
    } catch (error) {
      console.log('🚀 ~ invitCohost ~ error:', error);
    }
  };

  const handleInviteCohost = (response: any) => {
    console.log('Receiver Name:', receiverName);
    console.log('Response:', response);

    if (response && receiverName) {
      setViewers(prev =>
        prev.map(v =>
          v?._id === receiverName ? { ...v, isInvited: true } : v,
        ),
      );
      dispatch(setSendRequestList(receiverName));
    }
  };

  useEffect(() => {
    return socketService.on(SOCKET_EVENTS.INVITE_COHOST, handleInviteCohost);
  }, [dispatch, receiverName]);

  // --- Fetch stream viewers via socket ---
  useEffect(() => {
    if (!isVisible || !channelName || !user?._id) return;

    const handleStreamViewers = (data: any) => {
      console.log('[get-stream-viewers] response:', JSON.stringify(data));
      setViewers(data?.viewers ?? []);
    };

    const unsubscribe = socketService.on(SOCKET_EVENTS.GET_STREAM_VIEWERS, handleStreamViewers);

    socketService.emit(
      SOCKET_EVENTS.GET_STREAM_VIEWERS,
      buildGetStreamViewersPayload(channelName, user._id, debouncedSearch),
    );

    return unsubscribe;
  }, [isVisible, channelName, user?._id, debouncedSearch]);

  const renderItem = useCallback(
    ({ item: e, index }: any) => (
      <TouchableOpacity className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            source={{ uri: e?.photo }}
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
          onPress={() => invitCohost(e?._id)}
        >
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
      className="justify-end m-0"
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity
              onPress={() => {
                setIsVisible(false);
                setIsVisibleLiveRequest(false);
              }}
            >
              <Icons.CrossIcon color="#000" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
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
            data={viewers}
            keyExtractor={(item, index) => item?._id ?? index.toString()}
            renderItem={renderItem}
            onEndReachedThreshold={0.7}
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
