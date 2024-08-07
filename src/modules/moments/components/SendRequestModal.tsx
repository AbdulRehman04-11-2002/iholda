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
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import JoinLiveModal from './JoinLiveModal';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import Icons from '../../../components/Icons';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setIsLiveRequest?: any;
}

export const SendRequestModal = ({ isVisible, setIsVisible, setIsLiveRequest }: Props) => {
  const [searchText, setSearchText] = useState('');
  const [isJoinLiveModal, setIsJoinLiveModal] = useState(false);
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();

  const [sentStatus, setSentStatus] = useState<number[]>([]); // Array to track sent status for each item

  const renderItem = useCallback(
    ({ item: e, index }: any) => (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            source={require('../../../../assets/images/CommentUserAvatar.png')}
            className="h-[46px] w-[46px] rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] text-[18px] tracking-[0.2px] font-medium ml-4">
            username
          </Text>
        </View>
        <TouchableOpacity
          className={`${
            sentStatus[index] ? 'bg-[#E2E2E2]' : 'bg-[#00A423]'
          } rounded-md w-[77px] justify-center items-center py-1`}
          onPress={() => {
            // Handle button press logic here
            if (!sentStatus[index]) {
              const updatedStatus: any = [...sentStatus];
              updatedStatus[index] = true;
              setSentStatus(updatedStatus); // Update the sentStatus array for the specific item
            }
          }}>
          <Text className={`${sentStatus[index] ? 'text-black' : 'text-white'}`}>
            {sentStatus[index] ? 'Sent' : 'Invite'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    ),
    [sentStatus] // Ensure renderItem re-renders when sentStatus changes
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
              <Icons.CrossIcon color="#000" />
            </TouchableOpacity>
            <Text className="text-[15px] font-bold text-[#585859] leading-[16] tracking-[0.2]">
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
        <JoinLiveModal
          visible={isJoinLiveModal}
          onClose={setIsJoinLiveModal}
          modalHeading="Join Live"
          modalText="@username wants you to join their live"
          modalText2="Your followers will be notified that you are going live"
          buttonText="Reject"
          buttonText1="Accept"
          // singleButton={true}
          onPressButton={() => setIsJoinLiveModal(false)}
          onPressButton1={() => {
            setIsJoinLiveModal(false);
            setIsVisible(false);
            setIsLiveRequest(false);
            // navigate('LiveScreen');
          }}
        />
      </View>
    </Modal>
  );
};
