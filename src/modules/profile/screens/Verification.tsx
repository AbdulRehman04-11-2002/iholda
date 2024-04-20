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

const Verification = () => {
  const [verificationData, setVerificationData] = useState<any>();
  console.log('🚀 ~ Verification ~ verificationData:', verificationData);
  const { user } = useSelector(userSelector);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      const res: any = await Api.getVerificationStatus(user?._id);
      console.log('🚀 ~ getData ~ res:', res);
      setVerificationData(res?.data);
    } catch (error) {
      console.log('🚀 ~ getData ~ error:', error);
    }
  };

  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Verification" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="items-center mt-8">
          <Text className={`${text({ type: 'r14' })}`}>
            Usernames’s verification level is currently at
          </Text>
          <Text className={`${text({ type: 'b26' })} font-[900]`}>
            {verificationData?.verificationStatus || '0%'}
          </Text>
        </View>
        <VerificationRegistration label="Registration" labelRating={10} />
        <VerificationRegistration
          label="Basic verification"
          labelRating={20}
          list={[
            'Basic information verified',
            'User was also referenced by two other users who them.',
          ]}
          image={true}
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
    </View>
  );
};

export default Verification;
