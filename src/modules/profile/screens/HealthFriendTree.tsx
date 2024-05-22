import { View, Text, Image, Pressable, ScrollView, TouchableOpacity } from 'react-native';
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
  const { treeId,notification, friend }: any = params || {};
  console.log("🚀 ~ HealthFriendTree ~ notification:", notification)
  // const { user } = useSelector(userSelector);
  const [sunImage, setSunImage] = React.useState(false);
  const [toolImage, setToolImage] = React.useState(false);
  const [seedUpgrade, setSeedUpgrade] = React.useState(false);
  const [bigtree, setBigTree] = React.useState(false);
  const [dataTreeLevel, setTreeLevelData] =  React.useState([]);
  const [TreeData, setTreeData] = React.useState<any>()
  console.log("🚀 ~ HealthFriendTree ~ TreeData:", TreeData)
  const userData = useSelector(selectUser);

  useEffect(() => {
    getTreeLevelData();
    getTreeData()
  }, []);

  useEffect(() => {
    if(!!TreeData){
      if(TreeData?.level === 0 && TreeData?.health <= 1000 && Number(getNumberOfDaysPassed(TreeData?.createdAt)) <= 1){
        //
      }else if(TreeData?.level === 0 && TreeData?.health <= 1000 && Number(getNumberOfDaysPassed(TreeData?.createdAt)) === 2){
        setSeedUpgrade(true)
        setSunImage(true)
      }else if(TreeData?.level === 1 && TreeData?.health >= 1000 && Number(getNumberOfDaysPassed(TreeData?.createdAt)) >= 7){
        setBigTree(true)
      }
    }
  }, [TreeData])
  
  const getNumberOfDaysPassed = (createdAt: string) => {
    const createdAtDate: any = new Date(createdAt);
    const currentDate: any = new Date();

    if(!createdAtDate){
      return ''
    }

    // Calculate the difference in time
    const timeDifference = currentDate - createdAtDate;

    // Convert time difference from milliseconds to days
    const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    return daysDifference;
  };

  const handleHarvest = async () => {
    try {
      const response: any = await Api.HarvestApples(treeId);
      navigation.navigate('Harvesting',{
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
  const getTreeLevelData = async () => {
    try {
      const response: any = await Api.GetTreesLevel(); //UC
      console.log("🚀 ~ getTreeData ~ response:", response)   
      setTreeLevelData(response?.data?.trees)
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  }

  const getTreeData = async () =>{
    if(!!friend){
      try {
        const response: any = await Api.GetFriendsTreeData(friend?._id); //REPLCE WITH GET TREE DATA USING TREE ID
        setTreeData(response?.data);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Something went wrong try again.',
        });
      }
    }
  }

  return (
    <View className="flex-1 bg-white">
      <FreindTreeHeader label="Friend Tree" wallet={seedUpgrade || toolImage} />
      <ScrollView className="flex-1">
        <View className="flex-1">
          {sunImage && (
            <View className="px-10">
              <Image source={require('../../../../assets/images/Sun.png')} className="h-20 w-20" />
            </View>
          )}
          {toolImage && (
            <View className="absolute top-28 left-2">
              <Image source={require('../../../../assets/images/Tool.png')} className="h-12 w-12" />
            </View>
          )}
          {!bigtree && (
            <View className="mt-20 px-8 items-center">
              <Text className={`${text({ type: 'b26' })} font-black text-[#868686]`}>
                6d : 23h : 59m : 31s{' '}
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
                source={{uri:getImageLink(notification?.sender?.photo?.mediaId)}}
                className="h-full w-full"
                />
              </View>
              <View className="w-8 h-8 rounded-full border-[3px] border-green-700 relative -left-1 items-center justify-center overflow-hidden bg-white">
                <Image
                source={{uri:getImageLink(userData?.photo?.mediaId)}}
                className="h-full w-full"
                />
              </View>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('TreeProductionLevelHealth')}
              className="bg-[#f6f6f6] items-center border border-gray-400 pr-1 rounded-md">
              <Text className={`${text({ type: 'r12' })}`}>Lv.0</Text>
              <View className="flex-row items-center gap-1">
                <View className="bg-white rounded-sm px-1 border border-gray-400">
                  <FontAwesome name="plus" color={'red'} size={15} />
                </View>
                <Text className={`${text({ type: 'r12' })}`}>400</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View className="">
            <View className={`absolute z-10 ${bigtree ? 'left-[35%]' : 'left-[43%]'} -top-4`}>
              <View
                className={`bg-[#292d32] ${
                  bigtree ? 'w-[150] h-[38]' : seedUpgrade ? 'w-[58] h-[38]' : 'w-[68] h-[48]'
                }  absolute top-8 rounded-b-3xl`}
              />
              {bigtree ? (
                <Image
                  source={require('../../../../assets/images/Big_tree.png')}
                  className="absolute -top-[100px]"
                />
              ) : (
                <>
                  {seedUpgrade ? (
                    <Image
                      source={require('../../../../assets/images/SeddUpgrade.png')}
                      className="absolute -top-20 -left-4"
                    />
                  ) : (
                    <Image
                      source={require('../../../../assets/images/Seed.png')}
                      className="w-[78px] h-[78px]"
                    />
                  )}
                </>
              )}
            </View>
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
                <Text className={`${text({ type: 'b20' })} font-black tracking-wide`}>0/0</Text>
              </View>
              <Text className={`${text({ type: 'b14' })} mt-2 tracking-wide`}>Hourly Production</Text>
            </View>
            <Pressable 
             onPress={() => (navigation.navigate('TreeProductionLevelHealth'),{dataTreeLevel:dataTreeLevel})}
            className="bg-[#b2b948] ml-2 mb-4 px-1 py-1 border border-gray-400 items-center justify-center rounded-full">
              <Entypo name="plus" color={'white'} />
            </Pressable>
          </View>
          <View className="mt-5 items-center px-8 mb-5">
            <Pressable
              onPress={handleHarvest}
              className="bg-[#c4c4c4] py-3 px-8 rounded-2xl border-[#6d6d42] border-[3px]">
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
