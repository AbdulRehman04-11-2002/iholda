import { Image, Pressable, StyleSheet, Text, View, ScrollView} from 'react-native';
import React, { useEffect, useState } from 'react';
import { text } from '../../../theme/text';
import Entypo from 'react-native-vector-icons/Entypo';
import HarvestCapacityandSpeedModal from '../components/friendTree/HarvestCapacityandSpeedModal';
import Toast from 'react-native-toast-message';
import { useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import {setUser, selectUser } from '../../../store/userDataSlice';
import { setUserInfo } from '../../../store/auth/userSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import UpgradeHarvestButton from '../../../../assets/svg/UpgradeHarvestButton.svg';
import CollectAllButton from '../../../../assets/svg/CollectAllButton.svg';
import CurrentTimeRemaining from '../../../../assets/svg/CurrentTimeRemaining.svg';
import Screen from '../../../components/Screen';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { treeApi } from '../../../api/profile/profile.api';
import { getApiErrorMessage } from '../../../api/client/error';
import { profileKeys } from '../../../api/profile/profile.keys';

enum HARVESTING_MESSAGE {
STARTED = '',
PROGRESS = 'Harvesting already in progress',
COMPLETED = 'Harvesting completed'
}

const Harvesting = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const dispatch = useAppDispatch();
  const { TreeData: treeData }: any = params || {};
  const [TreeData, setTreeData] = useState(treeData);
  console.log("treeeeData",TreeData)
  const userData = useSelector(selectUser);

  const [isModalvisible, setIsmodalVisible] = React.useState(false);
  const [isSecondModalvisible, setIsSecondmodalVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [formattedTime, setFormattedTime] = React.useState('00:00:00');
  const [isTimerActive, setIsTimerActive] = useState(false); // State to track if the timer is active
  const intervalIdRef = React.useRef<any>(null); // Ref to store the interval ID
  
  const {
    _id: treeId,
    harvestCapacity: HARVEST_CAPACITY,
    harvestingApples: HARVESTED_APPLES_PER_CAPACITY,
    harvestSpeed: HARVEST_SPEED,
    harvestingBasket: HARVESTABLE_APPLES,
    harvestedApplesCount: HARVESTED_APPLES_COUNT,
    updatedAt: START_TIME,
    harvestEndTime: END_TIME = '2024-05-23T13:41:52.5430Z',
  } = TreeData;
  const HARVESTED_APPLES = userData?.appleCount || 0;
  const queryClient = useQueryClient();
  const harvestMutation = useMutation({ mutationFn: () => treeApi.harvestApples(treeId) });
  const upgradeCapacityMutation = useMutation({ mutationFn: () => treeApi.upgradeHarvestCapacity(treeId) });
  const upgradeSpeedMutation = useMutation({ mutationFn: () => treeApi.upgradeHarvestSpeed(treeId) });
  const collectApplesMutation = useMutation({ mutationFn: () => treeApi.collectApples(treeId) });

  useEffect(() => {
    console.log(
      '🚀 ~ useEffect ~ START_TIME && END_TIME:',
      START_TIME && END_TIME,
      START_TIME,
      END_TIME,
      TreeData
    );
    handleTimer()
    return () => clearInterval(intervalIdRef?.current); // Cleanup on unmount
  }, [START_TIME, END_TIME]);

  const handleTimer = () => {
    if (START_TIME && END_TIME) {
      const startTime = new Date(START_TIME).getTime();
      const endTime = new Date(END_TIME).getTime();
      const currentTime = new Date().getTime();

      if (currentTime >= endTime) {
        // Timer already expired dont start timer set progress to 100
        setProgress(100);
        setFormattedTime('00:00:00');
        setIsTimerActive(false);
        return;
      }

      //start timer
      setIsTimerActive(true); // Set timer as active

      intervalIdRef.current = setInterval(async () => {
        const currentTime = new Date().getTime();

        if (currentTime >= endTime) {
          const response:any = await harvestMutation.mutateAsync();
          if(response?.message !== HARVESTING_MESSAGE.COMPLETED || progress === 100){
            // backend timer not completed do not set progress completed
            return
          }
          // Timer completed
          setProgress(100);
          setFormattedTime('00:00:00');
          clearInterval(intervalIdRef?.current);
          setIsTimerActive(false); // Set timer as inactive
          return;
        }

        const totalDuration = endTime - startTime;
        const elapsed = currentTime - startTime;
        console.log('🚀 ~ intervalId=setInterval ~ totalDuration:', totalDuration, elapsed);

        const progress_elapsed = (elapsed / totalDuration) * 100;
        setProgress(progress_elapsed);

        const remainingTime = endTime - currentTime;
        const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
          .toString()
          .padStart(2, '0');
        const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60))
          .toString()
          .padStart(2, '0');
        const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000)
          .toString()
          .padStart(2, '0');
        setFormattedTime(`${hours}:${minutes}:${seconds}`);
      }, 5000);
    }else if(START_TIME && !END_TIME) {
        setProgress(100);
        setFormattedTime('00:00:00');
        setIsTimerActive(false);
        return;
    }
  }

  const handleModal = () => {
    setIsmodalVisible(true);
  };

  const handleUpgradeHarvestCapacity = async () => {
    try {
      const response: any = await upgradeCapacityMutation.mutateAsync();
      if (response?.statusCode === 200 && response?.data) {
        setTreeData(response.data);
        queryClient.setQueryData(profileKeys.treeById(treeId), response);
      }
      if (response?.message) {
        Toast.show({ type: 'success', text1: response.message });
      }
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, 'Something went wrong, try again.');
      if (errorMessage === 'You do not have enough community points to increase harvest capacity') {
        Toast.show({
          type: 'error',
          text1: 'Insufficient Community Points',
          text2: 'You do not have enough CP to increase the harvest capacity.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: errorMessage,
        });
      }
    } finally {
      setIsmodalVisible(false);
    }
  };

  const handleUpgradeHarvestSpeed = async () => {
    try {
      const response: any = await upgradeSpeedMutation.mutateAsync();
      if (response?.statusCode === 200 && response?.data) {
        setTreeData(response.data);
        queryClient.setQueryData(profileKeys.treeById(treeId), response);
      }
      if (response?.message) {
        Toast.show({ type: 'success', text1: response.message });
      }
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, 'Something went wrong, try again.');
      if (errorMessage === 'You do not have enough community points to increase harvest speed') {
        Toast.show({
          type: 'error',
          text1: 'Insufficient Community Points',
          text2: 'You do not have enough CP to increase the harvest speed.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: errorMessage,
        });
      }
    } finally {
      setIsSecondmodalVisible(false);
    }
  };

  const handleCollectApples = async () => {
    try {
      const response :any = await collectApplesMutation.mutateAsync();
      console.log(response, 'response');
      if (response?.statusCode === 200) {
        setTreeData(response?.data);
        queryClient.setQueryData(profileKeys.treeById(treeId), response);
        dispatch(setUserInfo({ ...userData, appleCount: userData?.appleCount + HARVESTABLE_APPLES }));
        dispatch(setUser({ ...userData, appleCount: userData?.appleCount + HARVESTABLE_APPLES }));
        Toast.show({
          type: 'success',
          text1: 'Successfully collected all of the apples',
        });
      }
    } catch (error) {
      console.log('🚀 ~ handleHarvest ~ error:', error);
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, 'Something went wrong, try again.'),
      });
    }
  };
 const disableCollectAll:any =  progress !== 100 || !HARVESTABLE_APPLES || isTimerActive
  return (
    <Screen>
      <View className="pt-2 pb-2 px-5">
        <Entypo name="cross" size={30} color={'#000'} onPress={() => navigation.goBack()} />
      </View>
      <View className="flex-row-reverse px-4 pb-2">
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
              Harvest capacity: {`${HARVESTED_APPLES_COUNT}/${HARVEST_CAPACITY}`}
            </Text>
            {/* {HARVEST_CAPACITY === 1500 && ( */}
              <Pressable onPress={handleModal} className="mb-1.5 mx-1">
                <UpgradeHarvestButton />
              </Pressable>
            {/* )} */}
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
            {HARVEST_SPEED === 120 && (
              <Pressable onPress={() => setIsSecondmodalVisible(true)} className="mb-1.5 mx-1">
                <UpgradeHarvestButton />
              </Pressable>
            )}
          </View>
          <View className="flex-row items-center space-x-1">
            <Text className={`${text({ type: 'r14' })} text-[#969696]`}>
              Time remaining to complete: {formattedTime}
            </Text>
            {formattedTime !== '00:00:00' && <CurrentTimeRemaining />}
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
          <Pressable style={{opacity:disableCollectAll?0.45:1}} onPress={handleCollectApples}
           disabled={disableCollectAll}
           >
            <CollectAllButton />
          </Pressable>
        </View>
      </View>
      <HarvestCapacityandSpeedModal
        visible={isModalvisible}
        modalHeading="Harvest Capacity "
        modalText="Harvest capacity"
        modalText2="1500"
        modalText3="Upgrade requirements"
        incrementText="3000"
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
        incrementText="240/H"
        modalText4="-50CP"
        modalPara="This will increase the total amount of apples your farm can harvest from 120 to 240."
        buttonText="Upgrade"
        onPressButton={handleUpgradeHarvestSpeed}
        onClose={() => setIsSecondmodalVisible(false)}
      />
    </Screen>
  );
};

export default Harvesting;
