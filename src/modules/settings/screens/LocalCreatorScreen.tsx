import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import StatusBarItem from '../../requestReference/components/StatusBarItem';
import { height } from '../../../utils/helpers';
import NoticeCardModal from '../components/NoticModal';
import { useDispatch, useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { setUserInfo } from '../../../store/auth/userSlice';
import { useLocalCreatorQuery } from '../../../services/references/references.query';
import { useSubmitVerificationMutation } from '../../../services/references/references.mutation';
import Screen from '../../../components/Screen';

const LocalCreatorScreen = ({ navigation }: any) => {
  const isSmallScreen = height < 700;
  const userData = useSelector(userSelector);
  const { user } = userData;
  const [communityPoints, setCommunityPoints] = useState(false);
  const [localBusiness, setLocalBusiness] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitVerificationMutation = useSubmitVerificationMutation();
  const dispatch = useDispatch();

  const { data, isLoading, error } = useLocalCreatorQuery();

  const handleSubmit = async () => {
    if (data?.data?.isLocalCreator === 'enable') {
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
    }
  };
  const { metCount, cp, localReviewCount, followersCount }: any = data ? data.data : {};

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-[20px] py-[15.5px]">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base ">Local Creator</Text>}
        />
      </View>
      <View className="px-[14px] pb-[15px] pt-[30px]">
        <Text className="text-[14px] text-black">Requirements</Text>
      </View>
      <View className={`px-4 ${isSmallScreen ? 'pb-8' : ''}`}>
        <StatusBarItem spacing={5} status={'completed'} title={'Registration'} />
        <StatusBarItem
          spacing={5}
          status={user?.isCommunityVerified !== 'verified' ? '' : 'completed'}
          crossIcon={true}
          title={'Community verification'}
          onPress={() => navigation.navigate('CommunityVerification')}
        />
        <StatusBarItem
          spacing={5}
          loading={isLoading}
          status={followersCount >= 500 ? 'completed' : ''}
          crossIcon={true}
          subTextColor={followersCount >= 500 ? 'black' : '#FF0000'}
          subText={`${followersCount}/500`}
          title={'Followers'}
        />
        <StatusBarItem
          spacing={5}
          loading={isLoading}
          status={metCount >= 10 ? 'completed' : ''}
          crossIcon={true}
          subTextColor={metCount >= 10 ? 'black' : '#FF0000'}
          subText={`${metCount}/10`}
          title={'Meet people'}
          onPress={() => navigation.navigate('MomentsStack')}
        />
        <StatusBarItem
          spacing={5}
          loading={isLoading}
          status={cp >= 400 ? 'completed' : ''}
          crossIcon={true}
          subTextColor={cp >= 400 ? 'black' : '#FF0000'}
          subText={`${cp}/400`}
          title={'Community points'}
          onPress={() => setCommunityPoints(true)}
        />
        <StatusBarItem
          spacing={5}
          loading={isLoading}
          status={localReviewCount >= 10 ? 'completed' : ''}
          crossIcon={true}
          subTextColor={localReviewCount >= 10 ? 'black' : '#FF0000'}
          subText={`${localReviewCount}/10`}
          title={'Review local businesses'}
          onPress={() => setLocalBusiness(true)}
        />
      </View>
      <View className="flex-1 items-center justify-end mb-[7px] px-[8px] pt-[114px]">
        <View className="py-[31px] px-[54px] rounded-[11px] bg-gray-200 w-full">
          <View className="gap-[27px] justify-center items-center">
            <Text className="text-[10px] text-black text-center">
              Please complete the requirements above to be able to submit your application
            </Text>
            {isSubmitting ? (
              <ActivityIndicator size="large" color="#0000ff" />
            ) : (
              <TouchableOpacity
                className={`py-[12.27px] px-[90px] rounded-[38px] bg-[#dbdbda]`}
                onPress={handleSubmit}
                disabled={user?.isLocalCreator !== 'enable'}
              >
                <Text className="text-[18.4px] tracking-[0.71px] text-white text-center">
                  Apply
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
      <NoticeCardModal
        onpress={() => setCommunityPoints(false)}
        visible={communityPoints}
        onClose={() => setCommunityPoints(false)}
        onpress2={() => setCommunityPoints(false)}
        title="Notice!"
        desc="You do not have the requi#FF0000 community points of 400"
        btnText1="Cancel"
        btnText2="Earn community points"
      />
      <NoticeCardModal
        onpress={() => setCommunityPoints(false)}
        visible={communityPoints}
        onClose={() => setCommunityPoints(false)}
        onpress2={() => {
          setCommunityPoints(false);
          navigation.navigate('Community');
        }}
        title="Notice!"
        desc="You do not have the required community points of 400"
        btnText1="Cancel"
        btnText2="Earn community points"
      />
      <NoticeCardModal
        onpress={() => setLocalBusiness(false)}
        visible={localBusiness}
        onClose={() => setLocalBusiness(false)}
        onpress2={() => {
          setLocalBusiness(false);
          navigation.navigate('BottomTabs', {
            screen: 'FeedMomentsSearch',
            params: { initialTab: 'restaurant' },
          });
        }}
        title="Notice!"
        desc="You need to have a local business reviews of five to get this requirement checked"
        btnText1="Cancel"
        btnText2="REVIEW NOW"
      />
    </ScrollView></Screen>
  );
};

export default LocalCreatorScreen;
