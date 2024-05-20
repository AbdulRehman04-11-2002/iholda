import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { text } from '../../../theme/text';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import Entypo from 'react-native-vector-icons/Entypo';
import HarvestCapacityandSpeedModal from '../components/friendTree/HarvestCapacityandSpeedModal';
import Toast from 'react-native-toast-message';
import Api from '../../../services/Api';
import { useRoute } from '@react-navigation/native';

const Harvesting = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { notification, treeId }: any = params || {};

  const [isModalvisible, setIsmodalVisible] = React.useState(false);
  const [isSecondModalvisible, setIsSecondmodalVisible] = React.useState(false);

  const handleModal = () => {
    setIsmodalVisible(true);
  };

  const handleUpgradeHarvestCapacity =async () =>{
    try {
      const response: any = await Api.UpgradeHarvestCapacity(treeId);
      setIsmodalVisible(false)
    } catch (error) {
      setIsmodalVisible(false)
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  }

  const handleUpgradeHarvestSpeed =async () =>{
    try {
      const response: any = await Api.UpgradeHarvestSpeed(treeId);
      setIsSecondmodalVisible(false)
    } catch (error) {
      setIsSecondmodalVisible(false)
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  }

  const handleHarvest = async () => {
    try {
      const response: any = await Api.HarvestApples(treeId);
      navigation.navigate('FreindTreeCalculateScreen',{
        treeId
      });
    } catch (error) {
      console.log('🚀 ~ handleModal ~ error:', error);
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  };
  return (
    <View className="flex-1 bg-white">
      <View className="pt-8 pb-3 px-5">
        <Entypo name="cross" size={30} color={'#000'} onPress={() => navigation.goBack()} />
      </View>
      <View className="flex-row-reverse px-4 pb-4">
        <View className="flex-row items-center gap-1">
          <Image source={require('../../../../assets/images/apple.png')} className="w-4 h-5" />
          <Text className="text-lg">20</Text>
        </View>
      </View>
      <View className="flex-1">
        <View className="mt-5 px-12">
          <View className="border border-black w-full h-[180px] rounded-2xl justify-center items-center">
            <Image source={require('../../../../assets/images/Tools.png')} />
            <Text className={`text-[#969696] absolute bottom-5`}>Harvesting...</Text>
          </View>
          <View className="flex-row mt-3 items-center">
            <Text className={`${text({ type: 'r14' })} mt-2 mb-5 text-[#969696]`}>
              Harvest capacity: 20/700
            </Text>
            <Pressable
              onPress={handleModal}
              className="bg-[#b2b948] ml-2 mb-3 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="border h-5 rounded-md">
            <View className="bg-green-600 absolute bottom-[-1px] left-[-1] w-10 h-5 rounded-md" />
          </View>
          <View className="flex-row mt-2 items-center">
            <Text className={`${text({ type: 'r14' })} mt-2 mb-5 text-[#969696]`}>
              Harvesting speed: 120/h
            </Text>
            <Pressable
              onPress={() => setIsSecondmodalVisible(true)}
              className="bg-[#b2b948] ml-2 mb-3 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="flex-row items-center">
            <Text className={`${text({ type: 'r14' })} text-[#969696]`}>
              Time remaining to complete : 00:10:39
            </Text>
            <Pressable className="bg-[#b2b948] ml-2 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
        </View>

        <View className="flex-1 pt-20 px-8 items-center gap-12">
          <View>
            <View className="flex-row item-center gap-2">
              <Text className={`text-[50px] text-center text-green-500`}>+20</Text>
              <Image
                source={require('../../../../assets/images/apple.png')}
                className="w-8 h-10 relative top-3"
              />
            </View>
            <Text className={`text-[24px] text-center text-gray-500`}>Harvested</Text>
          </View>
          <Pressable
            onPress={handleHarvest}
            className="bg-[#b2b948] py-3 px-8 rounded-2xl border-[#6d6d42] border-[3px]">
            <Text className={`${text({ type: 'b16' })} text-white font-black`}>COLLECT ALL</Text>
          </Pressable>
        </View>
      </View>
      <HarvestCapacityandSpeedModal
        visible={isModalvisible}
        modalHeading="Harvest Capacity "
        modalText="Harvest capacity"
        modalText2="1500"
        modalText3="Upgrade requirements"
        modalText4="-100CP"
        modalPara="This will increase the total amount of apples your farm can harvest from 1500 to 3000."
        buttonText="Upgrade"
        onPressButton={handleUpgradeHarvestCapacity}
        onClose={() => setIsmodalVisible(false)}
      />
      <HarvestCapacityandSpeedModal
        visible={isSecondModalvisible}
        modalHeading="Harvest Speed "
        modalText="Harvest speed"
        modalText2="120/H"
        modalText3="Upgrade requirements"
        modalText4="-50CP"
        modalPara="This will increase the total amount of apples your farm can harvest from 120 to 240."
        buttonText="Upgrade"
        onPressButton={handleUpgradeHarvestSpeed}
        onClose={() => setIsSecondmodalVisible(false)}
      />
    </View>
  );
};

export default Harvesting;
