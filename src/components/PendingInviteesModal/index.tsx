import { View, Text, TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import CustomProfileAvatar from '../CustomProfileAvatar';

export const PendingBalanceModal = ({ isVisible, onClose, invitees }) => {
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
              <CustomProfileAvatar
                photo={user?.photo}
                userName={user?.userName}
                size={26}
                profileId={user?._id}
                onPress={onClose}
                extraStyles={{ borderRadius: 20 }}
              />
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
