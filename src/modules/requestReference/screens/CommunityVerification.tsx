import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import React, { useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import StatusBarItem from '../components/StatusBarItem';
import { height } from '../../../utils/helpers';
import BusinessCardModal from '../../settings/components/BusinessCardModal';
import { useDispatch, useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { setUserInfo } from '../../../store/auth/userSlice';
import { useCommunityVerificationQuery } from '../../../services/references/references.query';
import { useSubmitVerificationMutation } from '../../../services/references/references.mutation';
import Screen from '../../../components/Screen';

const CommunityVerification = ({ navigation }: any) => {
  const isSmallScreen = height < 700;
  const { token } = useSelector(tokensSelector);
  const [selfieModal, setSelfieModal] = useState(false);
  const dispatch = useDispatch();
  const userData = useSelector(userSelector);
  const { user } = userData;
  const [submiteModalTrue, setSubmiteModalTrue] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitVerificationMutation = useSubmitVerificationMutation();

  const { data, isLoading, error } = useCommunityVerificationQuery();

  const handleSubmit = async () => {
    if (data?.data?.isCommunityVerified === 'enable') {
      setIsSubmitting(true);
      try {
        await submitVerificationMutation.mutateAsync();
        dispatch(setUserInfo({ ...userData, isCommunityVerified: 'verified' }));
        navigation.navigate('BasicVerificationSubmitted');
      } catch (err) {
        console.error('Error submitting verification', err);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setSubmiteModalTrue(true);
    }
  };

  const { verifiedUsersCount, visitCount, isCommunityVerified } = data?.data || {};

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-5 py-4">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base">Community verification</Text>}
        />
      </View>
      <View className={`${isSmallScreen ? 'mb-8 mt-8' : 'mb-10 mt-14'}`}>
        <Text className={'text-center text-[12px] px-[77px] text-[#00000066]'}>
          Please complete the steps below to submit your community verification
        </Text>
      </View>
      <View className={`px-4 ${isSmallScreen ? 'pb-8' : ''}`}>
        <StatusBarItem
          status={user?.basicVerification?.isVerified ? 'completed' : 'pending'}
          title={'Pass basic verification'}
          loading={isLoading}
        />
        <StatusBarItem
          status={verifiedUsersCount >= 5 ? 'completed' : ''}
          subText={`${verifiedUsersCount}/5`}
          title={'Meet someone with basic verification'}
          loading={isLoading}
          subTextColor={verifiedUsersCount >= 5 ? 'black' : '#FF0000'}
          onPress={() => navigation.navigate('MomentsStack')}
        />
        <StatusBarItem
          status={visitCount >= 3 ? 'completed' : ''}
          subText={`${visitCount}/3`}
          title={'Visit a local business'}
          loading={isLoading}
          subTextColor={visitCount >= 3 ? 'black' : '#FF0000'}
          onPress={() =>
            navigation.navigate('BottomTabs', {
              screen: 'FeedMomentsSearch',
              params: { initialTab: 'restaurant' },
            })
          }
        />
        <StatusBarItem
          status={isCommunityVerified === 'enable' ? 'completed' : ''}
          title={'Verify selfie'}
          loading={isLoading}
          onPress={() =>
            isCommunityVerified === 'disable'
              ? navigation.navigate('SelfieTakenScreen')
              : setSelfieModal(true)
          }
        />
      </View>
      <View className="flex-1 items-center justify-end mb-[18%]">
        <TouchableOpacity
          className="rounded-full border-[5px] border-[#389de04d] py-[12.27px] px-[50px] justify-center items-center"
          onPress={handleSubmit}
        >
          {isSubmitting ? (
            <ActivityIndicator size="large" color="black" />
          ) : (
            <Text
              className={`text-[18.4px] tracking-[0.71px] text-black ${
                isCommunityVerified !== 'enable' ? 'opacity-[0.30]' : ''
              }`}
            >
              Submit
            </Text>
          )}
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
    </ScrollView></Screen>
  );
};

export default CommunityVerification;
