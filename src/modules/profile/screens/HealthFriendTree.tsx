import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import React, { useEffect } from 'react';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import { text } from '../../../theme/text';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useRoute } from '@react-navigation/native';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import TreeProductionLevelHealth from './TreeProductionLevelHealth';

const HealthFriendTree = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { treeId, notification, friend }: any = params || {};

  const [TreeData, setTreeData] = React.useState<any>();
  const [timeDifference, setTimeDifference] = React.useState('0d : 00h : 00m : 00s');

  const userData = useSelector(selectUser);
// console.log('treeId',treeId)
  //consts
  const otherUser = notification?.sender || friend;
  const tree_health = TreeData?.health;
  console.log("tree_health",TreeData)
  // const TREE_LEVEL = 7;
  const TREE_LEVEL =
    tree_health < 300
      ? 0
      : tree_health < 400
      ? 1
      : tree_health < 500
      ? 2
      : tree_health < 600
      ? 3
      : tree_health < 700
      ? 4
      : tree_health < 800
      ? 5
      : tree_health < 900
      ? 6
      : tree_health < 1000
      ? 7
      : -1;

  useEffect(() => {
    getTreeData();
  }, []);

  useEffect(() => {
    let intervalId: any = null;
    if (!!TreeData) {
      intervalId = setInterval(() => {
        const now: any = new Date();
        const then: any = new Date(TreeData?.createdAt); // Assuming createdDt is a valid date string

        const diffInMs = now - then;
        const totalSeconds = Math.floor(diffInMs / 1000);

        const days = Math.floor(totalSeconds / (3600 * 24));
        const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600)
          .toString()
          .padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60)
          .toString()
          .padStart(2, '0');
        const seconds = Math.floor(totalSeconds % 60)
          .toString()
          .padStart(2, '0');

        const newTimeDifferenceString = `${days}d : ${hours}h : ${minutes}m : ${seconds}s`;
        setTimeDifference(newTimeDifferenceString);
      }, 1000); // Update every second
    }

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [TreeData]); // Recalculate when createdDt changes

  // useEffect(() => {
  //   if (!!TreeData) {
  //     if (
  //       TreeData?.level === 0 &&
  //       TreeData?.health <= 1000 &&
  //       Number(getNumberOfDaysPassed(TreeData?.createdAt)) <= 1
  //     ) {
  //       //
  //     } else if (
  //       TreeData?.level === 0 &&
  //       TreeData?.health <= 1000 &&
  //       Number(getNumberOfDaysPassed(TreeData?.createdAt)) === 2
  //     ) {
  //       setSeedUpgrade(true);
  //       setSunImage(true);
  //     } else if (
  //       TreeData?.level === 1 &&
  //       TreeData?.health >= 1000 &&
  //       Number(getNumberOfDaysPassed(TreeData?.createdAt)) >= 7
  //     ) {
  //       setBigTree(true);
  //     }
  //   }
  // }, [TreeData]);

  const getNumberOfDaysPassed = (): number => {
    const createdAtDate: any = new Date(TreeData?.createdAt);
    const currentDate: any = new Date();

    if (!createdAtDate) {
      return 0;
    }

    // Calculate the difference in time
    const timeDifference = currentDate - createdAtDate;

    // Convert time difference from milliseconds to days
    const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    return Number(daysDifference);
  };

  const handleHarvest = async () => {
    try {
      const response: any = await Api.HarvestApples(treeId);
      navigation.navigate('Harvesting', {
        TreeData,
      });
    } catch (error) {
      console.log('🚀 ~ handleModal ~ error:', error);
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  };

  const getTreeData = async () => {
    if (!!otherUser) {
      try {
        const response: any = await Api.GetTreeById(treeId); //REPLCE WITH GET TREE DATA USING TREE ID
        setTreeData(response?.data);
      } catch (error) {
        console.log('🚀 ~ getTreeData ~ error:', error);
        Toast.show({
          type: 'error',
          text1: 'Something went wrong try again.',
        });
      }
    }
  };

  const handleRenderTreeLevel = () => {
    switch (TREE_LEVEL) {
      case 0:
        return <Level_0 />;
      case 1:
        return <Level_1 />;
      case 2:
        return <Level_2 />;
      case 3:
        return <Level_3 />;
      case 4:
        return <Level_4 />;
      case 5:
        return <Level_5 />;
      case 6:
        return <Level_6 />;
      case 7:
        return <Level_7 />;
      default:
        return null; // or some default component if needed
    }
  };

  return (
    <View className="flex-1 bg-white">
      <FreindTreeHeader label="Friend Tree" wallet={TREE_LEVEL > 3} TreeData={TreeData} />
      <ScrollView className="flex-1">
        <View className="flex-1">
          {TREE_LEVEL > 0 && (
            <View className="px-10">
              <Image source={require('../../../../assets/images/Sun.png')} className="h-20 w-20" />
            </View>
          )}
          {TREE_LEVEL > 1 && (
            <View className="absolute top-28 left-2">
              <Image source={require('../../../../assets/images/Tool.png')} className="h-12 w-12" />
            </View>
          )}
          {TREE_LEVEL < 2 && (
            <View className="mt-20 px-8 items-center">
              <Text className={`${text({ type: 'b26' })} font-black text-[#868686]`}>
                {/* 6d : 23h : 59m : 31s{' '} */}
                {timeDifference}
              </Text>
              <Text className={`${text({ type: 'r14' })} text-[#c2c2c2] mt-2`}>
                Left for tree to start producing
              </Text>
            </View>
          )}
          <View className="flex-row items-center justify-between px-2 mt-28">
            <View className="flex-row justify-center">
              <View className="w-8 h-8 rounded-full border-[3px] border-green-700 relative -right-1 items-center justify-center overflow-hidden bg-white">
                <Image
                  source={{ uri: getImageLink(otherUser?.photo?.mediaId) }}
                  className="h-full w-full"
                />
              </View>
              <View className="w-8 h-8 rounded-full border-[3px] border-green-700 relative -left-1 items-center justify-center overflow-hidden bg-white">
                <Image
                  source={{ uri: getImageLink(userData?.photo?.mediaId) }}
                  className="h-full w-full"
                />
              </View>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('TreeProductionLevelHealth', { treeId: treeId })}    
                className="bg-[#f6f6f6] items-center border border-gray-400 pr-1 rounded-md">
              <Text className={`${text({ type: 'r12' })}`}>Lv.{TreeData?.level}</Text>
              <View className="flex-row items-center gap-1">
                <View className="bg-white rounded-sm px-1 border border-gray-400">
                  <FontAwesome name="plus" color={'red'} size={15} />
                </View>
                <Text className={`${text({ type: 'r12' })}`}>{tree_health}</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View className="">
            {/* <View className={`absolute z-10 ${bigtree ? 'left-[35%]' : 'left-[43%]'} -top-4`}> */}
            <View
              style={{
                position: 'absolute',
                zIndex: 10,
                // top: '50%',
                left: '50%',
                transform: [{ translateX: -50 }, { translateY: -50 }],
              }}>
              {handleRenderTreeLevel()}
            </View>
            {/* </View> */}
            <View className="mt-2 relative">
              <View className="w-full h-2 bg-[#537c2b]" />
              <View className="w-full h-52 bg-[#3c1f1b] " />
            </View>
          </View>
          <View className="mt-5 flex-row justify-center items-center">
            <View className="items-center">
              <View className="px-20 py-4 border border-black rounded-md justify-center">
                <Image
                  source={require('../../../../assets/images/apple.png')}
                  className="absolute left-6 w-6 h-8"
                />
                <Text
                  className={`${text({
                    type: 'b20',
                  })} font-black tracking-wide`}>{`${TreeData?.applesProduced}/${TreeData?.maxApples}`}</Text>
              </View>
              <Text className={`${text({ type: 'b14' })} mt-2 tracking-wide`}>
                Hourly Production
              </Text>
            </View>
            <Pressable
            onPress={() => navigation.navigate('TreeProductionLevelHealth', { treeId: treeId })}
              className="bg-[#b2b948] ml-2 mb-4 px-1 py-1 border border-gray-400 items-center justify-center rounded-full">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="mt-5 items-center px-8 mb-5">
            <Pressable
              onPress={handleHarvest}
              disabled={TreeData?.level === 0}
              className={`py-3 px-8 rounded-2xl border-[#6d6d42] border-[3px] ${TreeData?.level !== 0 ? 'bg-[#b2b948]' : 'bg-[#c4c4c4]'}`}
              >
              <Text className={`${text({ type: 'b16' })} text-white font-black`}>Harvest</Text>
            </Pressable>
            <Text className={`${text({ type: 'r10' })} pt-4 text-center text-[#9d9d9d]`}>
              You can harvest every 1 hour. Production will stop when cap is reached and will only
              continue when you harvest.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HealthFriendTree;

const Level_0 = () => {
  return (
    <Image
      source={require('../../../../assets/images/baby_seed.png')}
      className="h-24 w-24"
      // style={{backgroundColor:'red',height:100, width:100}}
    />
  );
};

const Level_1 = () => {
  return <Image source={require('../../../../assets/images/seedling.png')} className="h-50 w-50" />;
};

const Level_2 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/vegetative.png')}
      // className="bg-red h-38 w-32"
      style={{ height: 150, width: 100, marginTop: -50 }}
    />
  );
};

const Level_3 = () => {
  return (
    <Image
    resizeMode="contain"
    source={require('../../../../assets/images/plant.png')}
    style={{ height: 250, width: 300,marginTop: -160,marginLeft:-80}}
  />
  );
};

const Level_4 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/tree.png')}
      // className="h-36 w-36"
    style={{ height: 250, width: 300,marginTop: -160,marginLeft:-80}}
    />
 
  );
};

const Level_5 = () => {
  return (
    <Image
    resizeMode="contain"
    source={require('../../../../assets/images/tree_with_flowers.png')}
    style={{ height: 250, width: 300,marginTop: -160,marginLeft:-80}}
  />
  );
};

const Level_6 = () => {
  return (
    <Image
    resizeMode="contain"
    source={require('../../../../assets/images/tree_with_fruit.png')}
    style={{ height: 250, width: 300,marginTop: -160,marginLeft:-80}}
  />
  );
};

const Level_7 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/fully_grown_tree.png')}
      style={{ height: 150, width: 100, marginTop: -60 }}
    />
  );
};
