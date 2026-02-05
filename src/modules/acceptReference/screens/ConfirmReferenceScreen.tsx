import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import CustomHeader from '../../../components/Header/CustomHeader';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { CustomReferenceButton } from '../../../modules/requestReference/components/CustomReferenceButton';
import { View, Text } from 'react-native';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';
import { text } from '../../../theme/text';
import { height } from '../../../utils/helpers';
import { useRoute } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { referencesApi } from '../../../services/references/references.api';
import { treeApi } from '../../../services/profile/profile.api';
import { getApiErrorMessage } from '../../../services/client/error';

export const ConfirmReferenceScreen = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { treeId, notification }: any = params || {};

  const selectedNotification = useSelector((state: any) => state.notification.selectedNotification);
  const isSmallScreen = height < 700;
  const acceptOrRejectSeedRequestMutation = useMutation({
    mutationFn: treeApi.acceptOrRejectSeedRequest,
  });
  const referenceResponseMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      referencesApi.referenceResponse(userId, status),
  });

  const handleStatusPress = async (status: string) => {
    if (!!treeId) {
      try {
        await acceptOrRejectSeedRequestMutation.mutateAsync({
          notificationId: treeId,
          requestStatus: status === 'accepted' ? 'accept' : 'reject',
        });
        // console.log("result reject",result)
        if (status === 'rejected') {
          navigation.goBack();
          return;
        }
        navigation.navigate('PlantFriendTree', { treeId, notification });
        return;
      } catch (error: any) {
        console.log('🚀 ~ handleStatusPress ~ error:', error);
        toast.error(getApiErrorMessage(error));
        return;
      }
    }
    try {
      const result = await referenceResponseMutation.mutateAsync({
        userId: selectedNotification.sender._id,
        status,
      });
      console.log(result, 'reference response result');
      if (status === 'accepted') {
        navigation.navigate('ReferenceComplete', { type: 'accept' });
      } else if (status === 'rejected') {
        navigation.navigate('ReferenceComplete', { type: 'reject' });
      } else {
        toast.error('Unexpected error occured', { description: 'Please try later' });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <View className="px-6 flex-1">
      <CustomHeader
        showBackIcon
        centerComponent={
          <Text className={text({ type: 'm16', class: 'text-lg' })}>
            {treeId ? 'Friend tree request' : 'Confirm reference'}
          </Text>
        }
      />
      <View
        className={`flex-1 items-center justify-between ${isSmallScreen ? 'my-16' : 'mt-32 mb-36'}`}
      >
        <View>
          <Text className="text-center text-2xl font-bold mb-10">Do you know</Text>
          <View>
            <CustomProfileAvatar
              photo={selectedNotification?.sender?.photo && selectedNotification?.sender?.photo}
              size={140}
              userName={selectedNotification.sender.userName}
              extraStyles={{ borderWidth: 4, borderColor: 'rgb(54 83 20)' }}
            />
            <Text className="text-center text-gray-900 my-2 text-lg">{`@${selectedNotification?.sender?.userName}`}</Text>
          </View>
        </View>
        <View>
          <Text className="text-center text-gray-500 mb-12 mx-4">
            {treeId
              ? `@${selectedNotification.sender.userName} wants to start a friends tree with you`
              : `@${selectedNotification.sender.userName} says you know them in person and wants you to give them reference`}
          </Text>
          <View className="flex-row justify-center">
            <CustomReferenceButton
              title={'Reject'}
              customContainerClass={'bg-[#7e1e1c] border-0 px-10 mr-4 py-1.5'}
              customTextClass={'text-white text-sm py-0 my-0 font-normal'}
              onPress={() => handleStatusPress('rejected')}
            />
            <CustomReferenceButton
              title={'Accept'}
              customContainerClass={'bg-[#365213] border-0 px-8 ml-4 py-1.5'}
              customTextClass={'text-white text-sm py-0 my-0 font-normal'}
              onPress={() => handleStatusPress('accepted')}
            />
          </View>
        </View>
      </View>
    </View>
  );
};
