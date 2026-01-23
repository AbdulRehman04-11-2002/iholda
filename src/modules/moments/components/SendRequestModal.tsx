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
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import JoinLiveModal from './JoinLiveModal';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import Icons from '../../../components/Icons';
import { setSendRequestList, setUserList } from '../../../store/golive';
import socketService from '../../../services/Socket';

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
  const { sendRequestList } = useSelector((state: any) => state.goLive);
  const { userList } = useSelector((state: any) => state.goLive);
  const dispatch = useDispatch();

  const invitCohost = async (receiver: string) => {
    // CORRECTION: Directly set the receiver as a string
    setReceiver(receiver);
    
    try {
      socketService.emit('invite-cohost', {
        channelName: channelName,
        userId: user?._id,
        receiver: receiver
      });
    } catch (error) {
      console.log('🚀 ~ invitCohost ~ error:', error);
    }
  };

  const handleInviteCohost = (response: any) => {
    console.log('Receiver Name:', receiverName);
    console.log('Response:', response);
    
    if (response && receiverName) {
      const updatedUserList = userList?.map((user: any) => {
        return user?._id === receiverName ? { ...user, isInvited: true } : user;
      });
      
      dispatch(setUserList(updatedUserList));
      dispatch(setSendRequestList(receiverName));
    }
  };

  useEffect(() => {
    // Add event listener for socket
    socketService.on('invite-cohost', handleInviteCohost);
    
    // Cleanup listener on component unmount
    return () => {
      socketService.removeListener('invite-cohost', handleInviteCohost);
    };
  }, [receiverName]); // Add receiverName to dependency array

  const renderItem = useCallback(
    ({ item: e, index }: any) => (
      <TouchableOpacity
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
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
            onEndReachedThreshold={0.7}
          />
        </View>
      </View>
    </Modal>
  );
};