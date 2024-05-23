import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { text } from '../../../theme/text';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import Entypo from 'react-native-vector-icons/Entypo';
import HarvestCapacityandSpeedModal from '../components/friendTree/HarvestCapacityandSpeedModal';
import Toast from 'react-native-toast-message';
import Api from '../../../services/Api';
import { useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';

const Harvesting = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { TreeData }: any = params || {};
  const userData = useSelector(selectUser);
  console.log('🚀 ~ Harvesting ~ userData:', userData);

  const [isModalvisible, setIsmodalVisible] = React.useState(false);
  const [isSecondModalvisible, setIsSecondmodalVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  console.log('🚀 ~ Harvesting ~ progress:', progress);

  const treeId = TreeData?.TreeData;
  const HARVESTING_PROGRESS = 20;
  const HARVEST_CAPACITY = TreeData?.harvestCapacity;
  const HARVESTED_APPLES_PER_CAPACITY = TreeData?.harvestedApplesCount;
  const HARVEST_SPEED = TreeData?.harvestSpeed;
  const HARVESTABLE_APPLES = TreeData?.harvestingBasket || 20;
  const HARVESTED_APPLES = userData?.appleCount || 20;

  const START_TIME = TreeData?.updatedAt;
  const END_TIME = TreeData?.harvestEndTime || '2024-05-23T13:41:52.5430Z'
  const endTimeDate = new Date(END_TIME);

  // Get hours, minutes, and seconds from the Date object
  const hours = endTimeDate.getHours().toString().padStart(2, '0'); // Get hours and pad with leading zero if needed
  const minutes = endTimeDate.getMinutes().toString().padStart(2, '0'); // Get minutes and pad with leading zero if needed
  const seconds = endTimeDate.getSeconds().toString().padStart(2, '0'); // Get seconds and pad with leading zero if needed
  
  const formattedTime = `${hours}:${minutes}:${seconds}`;
  const currentDate = new Date();
if (currentDate > endTimeDate || currentDate.getTime() === endTimeDate.getTime()) {
    const formattedTime = '00:00:00';
    console.log(formattedTime);
} else {
    const hours = endTimeDate.getHours().toString().padStart(2, '0'); 
    const minutes = endTimeDate.getMinutes().toString().padStart(2, '0');
    const seconds = endTimeDate.getSeconds().toString().padStart(2, '0'); 

    const formattedTime = `${hours}:${minutes}:${seconds}`;
    console.log(formattedTime); 
}

  useEffect(() => {
    let intervalId: any = null;
    console.log("🚀 ~ useEffect ~ START_TIME && END_TIME:", START_TIME && END_TIME,START_TIME,END_TIME,TreeData)
    if (START_TIME && END_TIME) {
      intervalId = setInterval(() => {
        const startTime = new Date(START_TIME).getTime();
        const endTime = new Date(END_TIME).getTime();
        const currentTime = new Date().getTime();
        console.log('🚀 ~ intervalId=setInterval ~ startTime:', startTime, endTime, currentTime);

        if (currentTime >= endTime) {
          setProgress(100);
          return;
        }

        // if (currentTime <= startTime) {
        //   setProgress(0);
        //   return;
        // }

        const totalDuration = endTime - startTime;
        const elapsed = currentTime - startTime;
        console.log('🚀 ~ intervalId=setInterval ~ totalDuration:', totalDuration, elapsed);

        const progress = (elapsed / totalDuration) * 100;

        setProgress(progress);
      },1000);
    }
    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [START_TIME, END_TIME]);

  const handleModal = () => {
    setIsmodalVisible(true);
  };

  const handleUpgradeHarvestCapacity = async () => {
    try {
      const response: any = await Api.UpgradeHarvestCapacity(treeId);
      setIsmodalVisible(false);
    } catch (error) {
      setIsmodalVisible(false);
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  };

  const handleUpgradeHarvestSpeed = async () => {
    try {
      const response: any = await Api.UpgradeHarvestSpeed(treeId);
      setIsSecondmodalVisible(false);
    } catch (error) {
      setIsSecondmodalVisible(false);
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  };

  const handleHarvest = async () => {
    try {
      const response: any = await Api.HarvestApples(treeId);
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
          <Text className="text-lg">{HARVESTED_APPLES}</Text>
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
              Harvest capacity: {`${HARVESTED_APPLES_PER_CAPACITY}/${HARVEST_CAPACITY}`}
            </Text>
            <Pressable
              onPress={handleModal}
              className="bg-[#b2b948] ml-2 mb-3 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="border h-5 rounded-md">
            <View
              style={{
                backgroundColor: '#4caf50',
                height: '100%',
                borderRadius: 5,
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: `${progress}%`,
              }}
            />
          </View>
          <View className="flex-row mt-2 items-center">
            <Text className={`${text({ type: 'r14' })} mt-2 mb-5 text-[#969696]`}>
              Harvesting speed: {HARVEST_SPEED}/h
            </Text>
            <Pressable
              onPress={() => setIsSecondmodalVisible(true)}
              className="bg-[#b2b948] ml-2 mb-3 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="flex-row items-center">
            <Text className={`${text({ type: 'r14' })} text-[#969696]`}>
              Time remaining to complete : {formattedTime}
            </Text>
            <Pressable className="bg-[#b2b948] ml-2 h-4 border border-gray-400 items-center justify-center rounded-sm">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
        </View>

        <View className="flex-1 pt-20 px-8 items-center gap-12">
          <View>
            <View className="flex-row item-center gap-2">
              <Text className={`text-[50px] text-center text-green-500`}>
                +{HARVESTABLE_APPLES}
              </Text>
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
