import {
  FlatList,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import Icons from '../../../components/Icons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import BusinessCardModal from '../components/BusinessCardModal';
import Heart from '../../../../assets/svg/Heart.svg';
import Share from '../../../../assets/svg/share-icon.svg';
import Bookmark from '../../../../assets/svg/bookmark-icon.svg';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../components/Screen';

const BusinessProfile = () => {
  const navigation: any = useNavigation();
  const [isLinked, setIsLinked] = useState(false);
  const [isUnlinked, setIsUnlinked] = useState(false);
  return (
    <Screen statusBarStyle="dark-content">
      <ScrollView showsVerticalScrollIndicator={false}>
        <ImageBackground
          source={require('../../../.././assets/images/resturant.png')}
          className="h-[358px]"
        >
          <View className="pt-[24.96px] px-[26px]">
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icons.ArrowLeftIcon color="#fff" />
            </TouchableOpacity>
            <View className="absolute right-[16.59px] top-[156.96px] gap-[30.9px]">
              <TouchableOpacity>
                <Heart />
              </TouchableOpacity>
              <TouchableOpacity>
                <Share />
              </TouchableOpacity>
              <TouchableOpacity>
                <Bookmark />
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center gap-[33px] absolute top-[270px] pl-[28px]">
              <View className="justify-center items-center gap-[4px]">
                <TouchableOpacity className="h-[45px] w-[45px] rounded-[70px] justify-center items-center bg-[#0584FA] ">
                  <Image source={require('../../../../assets/images/direction.png')} />
                </TouchableOpacity>
                <Text className="text-[10px] font-Regular text-white">Direction</Text>
              </View>
              <View className="justify-center items-center gap-[4px]">
                <TouchableOpacity className="h-[40px] w-[40px] rounded-[70px] justify-center items-center bg-[#3CC13B] ">
                  <Image source={require('../../../../assets/images/call.png')} />
                </TouchableOpacity>
                <Text className="text-[10px] font-Regular text-white">Call</Text>
              </View>
              <View className="justify-center items-center gap-[4px]">
                <TouchableOpacity className="h-[40px] w-[40px] rounded-[70px] justify-center items-center bg-[#676766] ">
                  <Image source={require('../../../../assets/images/camera--icon.png')} />
                </TouchableOpacity>
                <Text className="text-[10px] font-Regular text-white">Add Review</Text>
              </View>
            </View>
          </View>
        </ImageBackground>
        <View className="py-[21px] px-[10px]">
          <View className="gap-[18px]">
            <Text className="text-[#191919] font-extrabold text-[20px] leading-[23.9]">
              London pub
            </Text>
            <View className="flex-row">
              <Text className="text-[#00000080] font-Regular text-[14px] pr-[10px]">
                Customer reviews
              </Text>
              <View className="flex-row items-center">
                <AntDesign name="star" color={'#FFC859'} />
                <AntDesign name="star" color={'#FFC859'} />
                <AntDesign name="star" color={'#FFC859'} />
                <AntDesign name="star" color={'#FFC859'} />
                <AntDesign name="star" color={'#FFC859'} />
              </View>
              <Text className="text-[#00000080] pl-[2px] font-Regular text-[14px]">
                4.5 (24 reviews)
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-[#00000080] font-Regular text-[14px]">Location:</Text>
              <Text className="text-[#0584FA] pl-[7px] font-Regular text-[14px]">
                SW1 3TY, London, United kingdom
              </Text>
            </View>
            <Text className="text-[#00000080] font-Regular text-[14px]">
              Cost: <Text className="text-[#000] pl-[7px] font-Regular text-[12px]">Average</Text>
            </Text>
            <Text className="text-[#00000080] font-Regular text-[14px]">
              Contact number:{' '}
              <Text className="text-[#000] pl-[7px] font-Regular text-[12px]">+4479777442998</Text>
            </Text>
            <Text className="text-[#00000080] font-Regular text-[14px]">
              Opening times:{'   '}
              <Text className="text-[#01891E] font-medium">
                Open Now . <Text className="text-[#000000]">Closes at 8pm</Text>
              </Text>
            </Text>
            <View>
              <Text className="text-[#000] font-bold text-[14px]">Restaurant Overview</Text>
              <Text className="text-[#191919] font-Regular text-[15px] pt-[6px]">
                I'm a product manager with 2 years experience actively seeking full-time management
                roles. In the meantime, I'm offering quick job services as side hustles, available
                to assist with various tasks.
              </Text>
            </View>
          </View>
          <View className="py-[28px]">
            <Text className="text-[#000] font-bold text-[14px]">Featured images</Text>
            <View className="pt-[16px]">
              <FlatList
                data={[1, 2, 3]}
                keyExtractor={(_, index) => index.toLocaleString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => {
                  return (
                    <TouchableOpacity onPress={() => navigation.navigate('RequestBusinessSent')}>
                      <Image
                        source={require('../../../.././assets/images/resturant.png')}
                        className="w-[232.29px] h-[276.54px] rounded-3xl mr-[13px]"
                      />
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </View>
          <View className="pt-[40px] justify-center items-center">
            <TouchableOpacity
              onPress={() => (!isLinked ? setIsLinked(true) : setIsUnlinked(true))}
              className={`justify-center items-center w-[212px] h-[39px] rounded-[31px] ${
                isLinked ? 'bg-[#AD1717]' : 'bg-black'
              } `}
            >
              <Text className="font-Regular text-[13px] text-white">Link Business</Text>
            </TouchableOpacity>
          </View>
        </View>
        <BusinessCardModal
          onpress2={() => setIsLinked(false)}
          onpress={() => navigation.navigate('RequestBusinessSent')}
          visible={isLinked}
          onClose={() => setIsLinked(false)}
          title="Link Business"
          desc="By linking this business to your profile, you get notifications concerning this business."
          btnText1="CANCEL"
          btnText2="LINK BUSINESS"
        />
        <BusinessCardModal
          onpress2={() => setIsUnlinked(false)}
          onpress={() => navigation.navigate('')}
          visible={isUnlinked}
          onClose={() => setIsUnlinked(false)}
          title={'Unlink Business'}
          desc={
            'By Unlinking this business from your profile, you will not get notifications concerning this business.'
          }
          btnText1="CANCEL"
          btnText2={'Unlink'}
          btnColor="#AD1717"
        />
      </ScrollView>
    </Screen>
  );
};

export default BusinessProfile;
