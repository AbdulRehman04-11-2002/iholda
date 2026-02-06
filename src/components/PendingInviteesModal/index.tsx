import { View, Text, Image, TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import { Userpic } from '@kolking/react-native-avatar';
import { getImageLink } from '../../modules/moments/helpers/imageHelpers';
import { useNavigation } from '@react-navigation/native';
import { setOtherUserProfileId } from '../../store/uiSlice';
import { useDispatch } from 'react-redux';

export const PendingBalanceModal = ({ isVisible, onClose, invitees }) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.1}
      style={{ margin: 0, justifyContent: 'center' }}
    >
      <View className="m-6 bg-white p-4 rounded-2xl">
        <View className="mb-4">
          <Text className="text-lg font-semibold text-center my-3 text-[#696868]">
            Pending Balance
          </Text>
          <Text className="text-xs text-gray-500 text-center">
            Referral bonus is only available for withdrawal when the invited user passes basic
            verification and meets activity requirements.
          </Text>
        </View>
        <View className="border-t-2 border-gray-100 my-1" />
        {invitees.length > 0 ? (
          invitees.map((user, index) => (
            <View key={index} className="flex-row items-center my-2">
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  dispatch(setOtherUserProfileId(user?._id));
                  navigation.navigate('OtherUserProfileMain');
                }}
              >
                {user?.photo?.mediaId ? (
                  <Image
                    source={{ uri: getImageLink(user?.photo?.mediaId) }}
                    style={{ width: 26, height: 26, borderRadius: 20 }}
                  />
                ) : (
                  <Userpic size={26} name={user?.userName} />
                )}
              </TouchableOpacity>
              <Text className="ml-2 text-sm">{user?.userName}</Text>
            </View>
          ))
        ) : (
          <Text className="text-center my-4">No pending invitees.</Text>
        )}
        <TouchableOpacity
          onPress={onClose}
          className="items-center py-2 mt-6 mb-4 mx-24 bg-red-500 rounded-full"
        >
          <Text className="text-white font-medium">CLOSE</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};
