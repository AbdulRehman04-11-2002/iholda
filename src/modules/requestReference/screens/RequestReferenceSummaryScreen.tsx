import Header from '../../../components/Header/Header';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { text } from '../../../theme/text';
import StatusBarItem from '../components/StatusBarItem';
import { height } from '../../../utils/helpers';
import { selectUser } from '../../../store/userDataSlice';
import { useSelector } from 'react-redux';
import { toast } from 'sonner-native';
import { userSelector } from '../../../store/auth/userSelectors';
import CustomHeader from '../../../components/Header/CustomHeader';
import BusinessCardModal from '../../settings/components/BusinessCardModal';
import { useState } from 'react';
import Screen from '../../../components/Screen';

export const RequestReferenceSummaryScreen = ({ navigation }: any) => {
  const userData: any = useSelector(userSelector)?.user;
  const referenceUsers = userData?.basicVerification?.referenceUsers;
  const isSmallScreen = height < 700;
  const areAllUsersRejected =
    referenceUsers && referenceUsers.every(user => user.status === 'rejected');
  const areAllUsersAccepted =
    referenceUsers && referenceUsers.every(user => user.status === 'accepted');
  const [verificationModal, setVerificationModal] = useState(false);

  const handleToastShow = () => {
    if (areAllUsersAccepted) {
      toast.success('You are already a verified user.', { duration: 1800 });
    } else {
      toast.error('Please wait for all the users to respond.', {
        description: 'You already have a basic verification pending.',
        duration: 1800,
      });
    }
  };
console.log(userData.basicVerification, 'BasicVerify')
  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-6">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base">Verification</Text>}
        />
      </View>
      <View className={`${isSmallScreen ? 'mb-8 mt-8' : 'mb-10 mt-14'}`}>
        <Text className={'text-7xl text-center font-bold tracking-tighter leading-[2.5]'}>
          {userData?.basicVerification?.isVerified ? '20%' : '1O%'}
        </Text>
        <Text className={'font-bold text-lg text-center'}>Complete</Text>
      </View>
      <View className={`px-4 ${isSmallScreen ? 'pb-8' : ''}`}>
        <StatusBarItem status={'completed'} title={'Registration'} />
        <StatusBarItem
          status={
            userData.basicVerification !== null
              ? userData.basicVerification.isVerified
                ? 'completed'
                : 'pending'
              : ''
          }
          title={'Basic verification'}
          onPress={() => {
            if (areAllUsersRejected || userData.basicVerification === null) {
              navigation.navigate('BasicVerificationOne');
            } else {
              handleToastShow();
            }
          }}
        />
        <StatusBarItem
          title={'Community verification'}
          status={userData.isCommunityVerified === 'verified' ? 'completed' : ''}
          onPress={() => navigation.navigate('CommunityVerification')}
        />
        <StatusBarItem
          onPress={() => setVerificationModal(true)}
          lock={true}
          lockTitle="80"
          title={'ID verification'}
        />
        <StatusBarItem
          onPress={() => setVerificationModal(true)}
          lock={true}
          lockTitle="100"
          title={'After 1 year anniversary assessment'}
        />
      </View>
      <BusinessCardModal
        onpress={() => setVerificationModal(false)}
        visible={verificationModal}
        onClose={() => setVerificationModal(false)}
        title="Notice!"
        desc="You need to complete community verification first."
        btnText1="CLOSE"
        isSingleBtn
      />
    </ScrollView></Screen>
  );
};
