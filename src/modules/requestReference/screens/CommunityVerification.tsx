import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import StatusBarItem from '../components/StatusBarItem';
import { height } from '../../../utils/helpers';
import BusinessCardModal from '../../settings/components/BusinessCardModal';
import SelfieTakenScreen from './SelfieTakenScreen';

const CommunityVerification = ({ navigation, route }: any) => {
  const isSmallScreen = height < 700;
  const [selfie, setSelfie] = useState(false);
  const [selfieModal, setSelfieModal] = useState(false);
  const [submiteModalTrue, setSubmiteModalTrue] = useState(false);
  const { completed } = route?.params;
  console.log('🚀 ~ CommunityVerification ~ completed:', completed);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-[20px] py-[15.5px]">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base ">Community verification</Text>}
        />
      </View>
      <View className={`${isSmallScreen ? 'mb-8 mt-8' : 'mb-10 mt-14'}`}>
        <Text className={'text-center text-[12px] px-[77px] text-[#00000066]'}>
          Please complete the steps below to submit your community verification
        </Text>
      </View>
      <View className={`px-4 ${isSmallScreen ? 'pb-8' : ''}`}>
        <StatusBarItem status={'completed'} title={'Pass basic verification'} />
        <StatusBarItem
          status={'panding'}
          subText={'1/5'}
          title={'Meet someone with basic verification'}
          onPress={() => navigation.navigate('MomentsStack')}
        />
        <StatusBarItem
          status={'panding'}
          subText={'0/3'}
          title={'Visit a local business'}
          onPress={() => navigation.navigate('MetPeople')}
        />
        <StatusBarItem
          status={completed ? 'completed' : 'panding'}
          title={'Verify selfie'}
          onPress={() =>
            !selfie ? navigation.navigate('SelfieTakenScreen') : setSelfieModal(true)
          }
          opacity={true}
        />
      </View>
      <View className="flex-1 items-center justify-end mb-[80.47px]">
        <TouchableOpacity
          className="rounded-[38px] border-[5px] border-[#389de04d] py-[12.27px] px-[50px] justify-center items-center"
          onPress={() => setSubmiteModalTrue(true)}>
          <Text className="text-[18.4px] tracking-[0.71px] text-black opacity-[0.30]">Submit</Text>
        </TouchableOpacity>
      </View>
      <BusinessCardModal
        onpress={() => setSelfieModal(false)}
        visible={selfieModal}
        onClose={() => setSelfieModal(false)}
        title="Notice!"
        desc="You need to complete the above steps before verifying your selfie."
        btnText1="CLOSE"
        isSingleBtn
      />
      <BusinessCardModal
        onpress={() => setSubmiteModalTrue(false)}
        visible={submiteModalTrue}
        onClose={() => setSubmiteModalTrue(false)}
        title="Notice!"
        desc="You need to complete all the above steps before submitting"
        btnText1="CLOSE"
        isSingleBtn
      />
    </ScrollView>
  );
};

export default CommunityVerification;
