import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import StatusBarItem from '../../requestReference/components/StatusBarItem';
import { height } from '../../../utils/helpers';
import NoticeCardModal from '../components/NoticModal';

const LocalCreatorScreen = ({ navigation, route }: any) => {
  const isSmallScreen = height < 700;
  const [communityPoints, setCommunityPoints] = useState(false);
  const [localBusiness, setLocalBusiness] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-[20px] py-[15.5px]">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base ">Local Creator</Text>}
        />
      </View>
      <View className="px-[14px] pb-[15px] pt-[73px]">
        <Text className="text-[14px] text-black">Requirements</Text>
      </View>
      <View className={`px-4 ${isSmallScreen ? 'pb-8' : ''}`}>
        <StatusBarItem spacing={5} status={'completed'} title={'Registration'} />
        <StatusBarItem
          spacing={5}
          status={'panding'}
          crossIcon={true}
          title={'Community verification'}
        />
        <StatusBarItem
          spacing={5}
          status={'completed'}
          crossIcon={true}
          subTextColor={'#000'}
          subText={'500/500'}
          title={'Followers'}
          onPress={() => navigation.navigate('PaymentCompleted')}
        />
        <StatusBarItem
          spacing={5}
          status={'panding'}
          crossIcon={true}
          subText={'3/10'}
          title={'Meet people'}
        />
        <StatusBarItem
          spacing={5}
          status={'panding'}
          crossIcon={true}
          subText={'25/400'}
          title={'Community points'}
          onPress={() => setCommunityPoints(true)}
        />
        <StatusBarItem
          spacing={5}
          status={'panding'}
          crossIcon={true}
          subText={'3/10'}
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
            <TouchableOpacity className="py-[12.27px] px-[90px] rounded-[38px] bg-[#DADADA]">
              <Text className="text-[18.4px] tracking-[0.71px] text-white text-center">Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <NoticeCardModal
        onpress={() => setCommunityPoints(false)}
        visible={communityPoints}
        onClose={() => setCommunityPoints(false)}
        title="Notice!"
        desc="You do not have the required community points of 400"
        btnText1="Cancel"
        btnText2="Earn community points"
      />
      <NoticeCardModal
        onpress={() => setCommunityPoints(false)}
        visible={communityPoints}
        onClose={() => setCommunityPoints(false)}
        title="Notice!"
        desc="You do not have the required community points of 400"
        btnText1="Cancel"
        btnText2="Earn community points"
      />
      <NoticeCardModal
        onpress={() => setLocalBusiness(false)}
        visible={localBusiness}
        onClose={() => setLocalBusiness(false)}
        title="Notice!"
        desc="You need to have a local business reviews of five to get this requirement checked"
        btnText1="Cancel"
        btnText2="REVIEW NOW"
      />
    </ScrollView>
  );
};

export default LocalCreatorScreen;
