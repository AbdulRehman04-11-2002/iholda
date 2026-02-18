import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import TrialModalCard from '../components/TrialCardModal';
import Iconify from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import CheckIcon from '../../../../assets/svg/check-icon.svg';
import CrossIcon from '../../../../assets/svg/cross-icon.svg';
import TextInfoModal from '../components/TextInfoModal';
import Tooltip from 'react-native-walkthrough-tooltip';
import Screen from '../../../components/Screen';

const StartFreeTrial = () => {
  const navigation = useNavigation();
  const [trialModal, setTrialModal] = useState(false);
  const [infoModal, setInfoModal] = useState([]);
  const [infoContent, setInfoContent] = useState('');
  const tableHead = ['Features', 'Standard', 'Premium', 'Pro'];
  const tableData = [
    [
      'Sell live on iHolda',
      '✘',
      '✔',
      '✔',
      'This feature allows merchants who are registered as a creator to showcase their products and sell while Live streaming.',
    ],
    [
      'Restrict your DM',
      '✘',
      '✔',
      '✔',
      'This feature allows users to selectively control incoming messages and protect privacy.',
    ],
    [
      'Earn commission for reviews',
      '✘',
      '✔',
      '✔',
      'This feature enables creators to earn when reviewing a business, promoting visibility and revenue generation.',
    ],
    [
      'Hide people you meet',
      '✘',
      '✔',
      '✔',
      'This feature allows the user privacy on their personal meetings and information regarding their connections.',
    ],
    [
      'Commision for reviewed items',
      '70Days',
      '600Days',
      '1Year',
      'This feature determines the length of time a user will continue earning commission from an item that they reviewed.',
    ],
    [
      'Collabrate with merchants',
      '✘',
      '1',
      '10',
      'This feature allows creators to collaborate and enter a partnership with merchants on the app for brand visibility and revenue generation.',
    ],
    [
      'Add a shop to your profile',
      '✘',
      '✘',
      '✔',
      'This feature enables users to Seamlessly integrate e-commerce into the iHolda profile, to aid in brand visibility and account management',
    ],
    [
      'Account guarantee',
      '✘',
      '✘',
      '✔',
      'This feature provide trust and security for transactions for users.',
    ],
    [
      'Set your DM/Call fee',
      '✘',
      '✘',
      '✔',
      'This feature allows for exclusivity and time/value prioritization by enabling creators monetize direct interactions with followers.',
    ],
    [
      'Hide invited by',
      '✘',
      '✔',
      '✔',
      'This feature enables users control personal information visibility and access from the public',
    ],
    [
      'Hide joined date',
      '✘',
      '✔',
      '✔',
      "This feature allows for users to pay for items and products bought within the platform, when they receive the item. Note that this is only available to users within the 'Free' and 'Premium' plan need to meet a certain amount of community points.",
    ],
    [
      'Earned ad revenue from views',
      '✘',
      '✔',
      '✔',
      'This feature highlights the percentage of cowries conversion to withdrawable cash that a user can perform per month.',
    ],
    [
      'Convert cowries to cash',
      '50%',
      '75%',
      '100%',
      'This feature enables users/creators generate income based on content viewership and ad sponsorship attached to their content.',
    ],
    [
      'cash on delivery',
      'Minimum CP Required',
      'Minimum CP Required',
      'Yes',
      'Availability of COD',
    ],
  ];

  const renderCellContent = (cellData:any, cellIndex:any, rowIndex:any) => {
    if (cellData === '✔') {
      return <CheckIcon />;
    }
    if (cellData === '✘') {
      return <CrossIcon />;
    }
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text
          className={`text-[10px] ${cellData === 'Minimum CP Required' && 'italic'} ${
            cellData === 'Yes' && 'italic'
          } 
          ${cellData === '75%' && 'font-semibold'}
          ${cellData === '50%' && 'font-semibold'}
          ${cellData === '100%' && 'font-semibold'}
          ${cellData === 'Unlimited' ? 'font-bold' : ''} mr-2`}
          style={{ color: cellData === 'Minimum CP Required' ? '#943D31' : 'black' }}>
          {cellData}
        </Text>
        {cellIndex === 0 && (
          <Tooltip
            isVisible={infoModal[rowIndex] || false}
            content={<Text className="text-[#545454] font-Regular text-[12px]">{infoContent}</Text>}
            placement="top"
            //@ts-ignore
            onClose={() => setInfoModal({ ...infoModal, [rowIndex]: false })}
          >
            <TouchableOpacity onPress={() => handleInfoPress(rowIndex)}>
              <AntDesign name={'exclamationcircle'} size={12} color="#757575" />
            </TouchableOpacity>
          </Tooltip>
        )}
      </View>
    );
  };

  const handleInfoPress = (rowIndex:any) => {
    setInfoContent(tableData[rowIndex][4]);
     //@ts-ignore
    setInfoModal({ ...infoModal, [rowIndex]: true });
  };

  return (
    <Screen statusBarStyle="dark-content"><ScrollView>
      <View className="flex-1 bg-white">
        <View
          className="flex-row items-center justify-between p-3"
          style={{ borderBottomWidth: 0.2, borderColor: 'black' }}>
          <View className="w-1/3">
            <TouchableOpacity
              className="self-start flex-row space-x-2 items-center"
              onPress={() => navigation.goBack()}>
              <Feather name="arrow-left" size={24} color="black" />
              <Text className="text-[18px] text-black">Back</Text>
            </TouchableOpacity>
          </View>
          <Text className="w-1/3 text-[17px] font-bold text-center">Upgrade</Text>
          <View className="w-1/3" />
        </View>
        <View
          className="rounded-md m-4"
          style={{
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 1,
            },
            shadowOpacity: 0.2,
            shadowRadius: 1.41,
            elevation: 2,
            backgroundColor: 'white',
          }}>
          <View className="flex-row bg-[#9747FF] rounded-t-lg">
            {tableHead.map((head, index) => (
              <Text
                key={index}
                className={`p-2 text-white text-[10px] ${
                  index === 0 ? 'w-[40%]' : 'w-[20%] text-center'
                }`}>
                {head}
              </Text>
            ))}
          </View>
          {tableData.map((rowData, rowIndex) => (
            <View
              key={rowIndex}
              className={`flex-row my-1.5 py-1 ${
                rowIndex % 2 === 0 ? 'bg-[#F6F6F6]' : 'bg-[#F9FAFB]'
              }`}>
              {rowData.slice(0, 4).map((cellData, cellIndex) => (
                <View
                  key={cellIndex}
                  className={`p-2 ${cellIndex === 0 ? 'w-[40%]' : 'w-[20%] items-center'}`}>
                  {renderCellContent(cellData, cellIndex, rowIndex)}
                </View>
              ))}
            </View>
          ))}
          <View className="flex-row py-1.5 bg-white">
            <Text className="p-2 w-[40%] text-[10px] font-bold">Price Per Month</Text>
            <Text className="p-2 w-[20%] text-[10px] font-bold text-center">Free</Text>
            <Text className="p-2 w-[20%] text-[10px] font-bold text-center text-[#00d24f]">
              <Text className="line-through text-[#ff0101]">$7</Text> $1
            </Text>
            <Text className="p-2 w-[20%] text-[10px] font-bold text-center text-[#00d24f]">
              <Text className="line-through text-[#ff0101]">$15</Text> $5
            </Text>
          </View>
          <View className="flex-row py-1.5 bg-white">
            <Text className="p-2 w-[40%] text-[10px] font-bold">Plans</Text>
            <View className="w-[20%]">
              <Text className="p-2 mx-1 text-[10px] text-center bg-gray-200 rounded-lg text-[#898989]">
                Current
              </Text>
            </View>
            <TouchableOpacity onPress={() => setTrialModal(true)} className="w-[20%]">
              <Text className="p-2 mx-1 text-[10px] text-center bg-[#9747FF] text-white rounded-lg">
                Free trial
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTrialModal(true)} className="w-[20%]">
              <Text className="p-2 mx-1 text-[10px] text-center bg-black text-white rounded-lg">
                Free trial
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TrialModalCard visible={trialModal} onClose={() => setTrialModal(false)} onpress={{}} />
        {/* <TextInfoModal visible={infoModal} onClose={() => setInfoModal(false)} text={infoContent} /> */}
      </View>
    </ScrollView></Screen>
  );
};

export default StartFreeTrial;

const styles = StyleSheet.create({});
