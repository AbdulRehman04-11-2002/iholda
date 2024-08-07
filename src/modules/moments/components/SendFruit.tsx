import React, { useState } from 'react';
import { Text, TouchableOpacity, View, FlatList } from 'react-native';
import Modal from 'react-native-modal';
import Cowrie from '../../../../assets/svg/Cowrie.svg';
import { sH, sW } from '../../../utils/helpers';
import AppleSVG from '../../../../assets/svg/Apple.svg';
import GrapesSVG from '../../../../assets/svg/Grapes.svg';
import KiwiSVG from '../../../../assets/svg/Kiwi.svg';
import AlmondSVG from '../../../../assets/svg/Almond.svg';
import StrawberrySVG from '../../../../assets/svg/Strawberry.svg';
import ArrowIcon from '../../../../assets/svg/ArrowIcon.svg';
import Money from '../../../../assets/svg/Money.svg';
import ArrowRight from '../../../../assets/svg/ArrowRight.svg';
import ReachargeSheet from './RechargeSheet';

const fruitSVGMapping: any = {
  Apples: AppleSVG,
  Grapes: GrapesSVG,
  Kiwi: KiwiSVG,
  Almond: AlmondSVG,
  Strawberry: StrawberrySVG,
};

const SendFruit = ({ isVisibleSendFruit, setIsVisibleSendFruit }: any) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isVisible, setIsVisible] = React.useState(false);

  let cowriesValue = 0;

  const data = [
    { id: 1, cowries: 10, fruitName: 'Apples' },
    { id: 2, cowries: 7, fruitName: 'Grapes' },
    { id: 3, cowries: 5, fruitName: 'Kiwi' },
    { id: 4, cowries: 3, fruitName: 'Almond' },
    { id: 5, cowries: 1, fruitName: 'Strawberry' },
  ];

  const handleSetDefaultFruit = () => {
    const appleItem: any = data.find(item => item.fruitName === 'Apples');
    if (appleItem) {
      setSelectedItem(appleItem.id);
    }
  };

  const onClose = () => {
    setIsVisibleSendFruit(false);
    setIsVisible(false);
  };

  const renderItem = ({ item }: any) => {
    const FruitSVG = fruitSVGMapping[item.fruitName];

    return (
      <TouchableOpacity
        style={{ width: sW / 4 - 12, height: sW / 4, marginBottom: 5 }}
        onPress={() => setSelectedItem(item.id)}>
        <View
          className={`flex-1 m-1.5 p-2 rounded-lg border ${
            selectedItem === item.id ? 'border-[#03A9F4] border-2' : 'border-gray-300'
          } bg-white items-center`}>
          {FruitSVG && <FruitSVG width={40} height={30} />}
          <Text className="text-gray-400 text-[12px]">{item.fruitName}</Text>
          <View className="flex-row items-center mt-1.5">
            <Cowrie width={20} height={20} />
            <Text className="text-gray-800 text-xs ml-1">{item.cowries}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      backdropColor="transparent"
      isVisible={isVisibleSendFruit}
      style={{ justifyContent: 'flex-end', margin: 0 }}
      onBackdropPress={() => setIsVisibleSendFruit(false)}
      onBackButtonPress={() => setIsVisibleSendFruit(false)}>
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-5 w-full rounded-t-xl h-3/5">
          <View className="flex-row justify-center w-full">
            <Text className="text-black text-sm font-bold">Send Fruit to a friend</Text>
          </View>
          <TouchableOpacity
            className="flex-row items-center self-end mt-7 mb-2"
            onPress={handleSetDefaultFruit}>
            <ArrowIcon width={15} height={15} />
            <Text className="text-gray-600 ml-2">Set default fruit to gift</Text>
          </TouchableOpacity>
          <FlatList
            data={data}
            showsVerticalScrollIndicator={false}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            numColumns={4}
            onEndReachedThreshold={0.7}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
          <Text className="text-red-600 text-xs text-right mb-2 font-semibold">
            Low Balance: <Text className="text-gray-600 font-normal">0 Cowries</Text>
          </Text>
          <TouchableOpacity
            onPress={() => setIsVisible(true)}
            className="flex-row items-center justify-between w-28 h-8 self-end bg-gray-200 border border-gray-300 rounded-md p-1 mb-2">
            <Money width={15} height={15} />
            <Text className="text-gray-700 text-xs">Recharge</Text>
            <ArrowRight width={15} height={15} />
          </TouchableOpacity>
          <TouchableOpacity
            disabled={cowriesValue <= 0}
            className={`h-11 w-[100%] rounded-md justify-center self-end mt-2 mb-5 ${
              cowriesValue <= 0 ? 'bg-gray-300' : 'bg-blue-500'
            }`}>
            <Text className="text-white text-center font-bold">Send</Text>
          </TouchableOpacity>
        </View>
      </View>
      <ReachargeSheet isVisibleRechargeSheet={isVisible} setIsVisibleRechargeSheet={onClose} />
    </Modal>
  );
};

export default SendFruit;
