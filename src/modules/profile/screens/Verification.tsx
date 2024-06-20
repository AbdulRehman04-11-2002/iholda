import { View, Text, ScrollView, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { text } from '../../../theme/text';
import VerificationRegistration from '../components/communityPoints/VerificationRegistration';
import Fontiso from 'react-native-vector-icons/Fontisto';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Api from '../../../services/Api';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import Screen from '../../../components/Screen';

const Verification = () => {
  const [verificationData, setVerificationData] = useState<any>();
  const { user } = useSelector(userSelector);
  console.log('🚀 ~ Verification ~ user:', user);
  const { user2 }: any = useRoute()?.params || {};
  console.log('🚀 ~ Verification ~ user2:', user2);

  useEffect(() => {
    getData();
  }, [user, user2]);

  const getData = async () => {
    try {
      if (user2) {
        const res: any = await Api.getVerificationStatus(user2?._id);
        console.log('🚀 ~ getData ~ res1:', res);
        setVerificationData(res?.data);
        return;
      }
      const res: any = await Api.getVerificationStatus(user?._id);
      setVerificationData(res?.data);
    } catch (error) {
      console.log('🚀 ~ getData ~ error:', error);
    }
  };

  return (
    <Screen style={{ paddingTop: 28, paddingHorizontal: 20 }}>
      <CommunityPointHeader label="Verification" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="items-center mt-8">
          <Text className={`${text({ type: 'r14' })}`}>
            {user2 ? user2.userName : user?.userName} verification level is currently at
          </Text>
          <Text className={`${text({ type: 'b26' })} font-[900]`}>
            {verificationData?.verificationStatus || '0%'}
          </Text>
        </View>
        <VerificationRegistration
          label="Registration"
          labelRating={10}
          verificationData={verificationData}
          isShowCheck={
            verificationData?.verificationStatus === '10%' ||
            verificationData?.verificationStatus === '30%'
          }
        />
        <VerificationRegistration
          label="Basic verification"
          labelRating={20}
          list={[
            'Basic information verified',
            'User was also referenced by two other users who them.',
          ]}
          // image={true}
          verificationStatus={verificationData?.verificationStatus}
          referredBy={verificationData?.referredBy}
          isShowCheck={verificationData?.verificationStatus === '30%'}
        />
        <View className="my-8">
          <Text>Stages left: 3</Text>
          <FlatList
            data={[{ val: 20 }, { val: 20 }, { val: 30 }]}
            keyExtractor={(_, index) => index.toLocaleString()}
            renderItem={({ item }) => (
              <View className="mt-3 bg-[#f7f7f7] px-3 py-4 rounded-xl flex-row items-center justify-around">
                <Fontiso name="locked" color="#dedede" size={20} />
                <Text className={`${text({ type: 'b34' })} text-[#dedede] font-black`}>
                  {item?.val}%
                </Text>
                <AntDesign name="rightcircle" color="#dedede" size={25} />
              </View>
            )}
          />
        </View>
      </ScrollView>
    </Screen>
  );
};

export default Verification;
