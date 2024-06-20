import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import React, { useCallback, useEffect } from 'react';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import { text } from '../../../theme/text';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import TreeProductionLevelHealth from './TreeProductionLevelHealth';
import AddButton from '../../../../assets/svg/FriendTreeAddButton.svg';
import HarvestButtonEmpty from '../../../../assets/svg/HarvestButton.svg';
import HarvestButtonFilled from '../../../../assets/svg/HarvestButtonFilled.svg';
import colors from '../../../theme/colors';
import Screen from '../../../components/Screen';

const HealthFriendTree = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { treeId, notification, friend }: any = params || {};

  const [TreeData, setTreeData] = React.useState<any>();
  const [timeDifference, setTimeDifference] = React.useState('0d : 00h : 00m : 00s');
  const [loading, setLoading] = React.useState(true);
  const userData = useSelector(selectUser);
  const otherUser = notification?.sender || friend;
  const tree_health = TreeData?.health;

  const TREE_LEVEL =
    tree_health <= 300
      ? 0
      : tree_health <= 400
      ? 1
      : tree_health <= 500
      ? 2
      : tree_health <= 600
      ? 3
      : tree_health <= 700
      ? 4
      : tree_health <= 800
      ? 5
      : tree_health <= 900
      ? 6
      : tree_health > 900
      ? 7
      : -1;

  useFocusEffect(
    useCallback(() => {
      getTreeData();
    }, [])
  );

  useEffect(() => {
    let intervalId: any = null;
    if (!!TreeData) {
      const targetTime = new Date(TreeData?.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000; // Example: 7 days from creation
      intervalId = setInterval(() => {
        const now = new Date().getTime();
        const diffInMs = targetTime - now;

        if (diffInMs <= 0) {
          setTimeDifference('Tree has started producing');
          clearInterval(intervalId);
        } else {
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
        }
      }, 1000); // Update every second
    }

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [TreeData]); // Recalculate when TreeData changes

  const handleHarvest = async () => {
    if (TreeData?.harvestCapacity === TreeData?.harvestedApplesCount) {
      console.log('ifffff');

      Toast.show({
        type: 'info',
        text1: 'Harvesting Capacity Reached',
        text2:
          'You have reached your harvesting limit. Increase the capacity to continue harvesting.',
      });
      navigation.navigate('Harvesting', {
        TreeData,
      });
    } else {
      try {
        const response: any = await Api.HarvestApples(treeId);
        console.log('responseeee', response);
        Toast.show({
          type: 'info',
          text1: response.message,
        });
        navigation.navigate('Harvesting', {
          TreeData: response.data,
        });
      } catch (error) {
        console.log('🚀 ~ handleModal ~ error:', error);
        Toast.show({
          type: 'error',
          text1: 'Something went wrong, please try again.',
        });
      }
    }
  };

  const getTreeData = async () => {
    if (!!otherUser) {
      setLoading(true);
      try {
        const response: any = await Api.GetTreeById(treeId);
        console.log('gettreeby id', response);
        setTreeData(response?.data);

        const targetTime = new Date(response?.data?.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000; // Example: 7 days from creation
        const now = new Date().getTime();
        const diffInMs = targetTime - now;

        if (diffInMs <= 0) {
          setTimeDifference('Tree has started producing');
        } else {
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
        }
      } catch (error: any) {
        console.log('🚀 ~ getTreeData ~ error:', error);
        let errorMessage = 'Something went wrong, try again.';
        const errorObject = JSON.parse(error?.message || '');
        errorMessage = errorObject?.message || errorMessage;
        Toast.show({
          type: 'error',
          text1: errorMessage,
        });
      } finally {
        setLoading(false);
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
        return null;
    }
  };

  const renderProgressBarContainer = () => {
    const progress = (TreeData?.applesProduced / TreeData?.maxApples) * 610;

    return (
      <View className="relative px-20 py-4 border border-black rounded-2xl justify-center overflow-hidden">
        <View
          style={{ width: `${progress}%` }}
          className="absolute left-0 top-0 bottom-0 bg-[#fcad61]"
        />
        <Image
          resizeMode="contain"
          source={require('../../../../assets/images/apple.png')}
          className="absolute left-6 w-6 h-8"
        />

        {TreeData ? (
          <Text
            className={`${text({
              type: 'b20',
            })} font-black tracking-wide relative`}>
            {`${TreeData?.applesProduced}/${TreeData?.maxApples}`}
          </Text>
        ) : (
          <ActivityIndicator color={colors.saffron} />
        )}
      </View>
    );
  };

  return (
    <Screen >
      {loading ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
          <ActivityIndicator size="large" color={colors.saffron} />
        </View>
      ) : (
        TreeData && (
          <>
            <FreindTreeHeader label="Friend Tree" wallet={true} TreeData={TreeData} />
            <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
              <View className="flex-1">
                <View className="flex-1 justify-between">
                  {TREE_LEVEL > 0 && (
                    <View className="px-10">
                      <Image
                        source={require('../../../../assets/images/Sun.png')}
                        className="h-20 w-20"
                      />
                    </View>
                  )}
                  {TREE_LEVEL > 1 && (
                    <View className="absolute top-28 left-2">
                      <Image
                        source={require('../../../../assets/images/Tool.png')}
                        className="h-12 w-12"
                      />
                    </View>
                  )}
                  {TREE_LEVEL < 2 && (
                    <View className="mt-[20%] px-8 items-center">
                      <Text className={`${text({ type: 'b26' })} font-black text-[#868686]`}>
                        {timeDifference}
                      </Text>
                      <Text className={`${text({ type: 'r14' })} text-[#c2c2c2] mt-2`}>
                        Left for tree to start producing
                      </Text>
                    </View>
                  )}
                  <View className="flex-row items-center justify-between px-2 mt-24">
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
                      onPress={() =>
                        navigation.navigate('TreeProductionLevelHealth', { treeId: treeId })
                      }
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
                    <View
                      style={{
                        position: 'absolute',
                        zIndex: 10,
                        left: '50%',
                        transform: [{ translateX: -50 }, { translateY: -50 }],
                      }}>
                      {handleRenderTreeLevel()}
                    </View>
                    <View className="mt-2 relative">
                      <View className="w-full h-2 bg-[#537c2b]" />
                      <View className="w-full h-52 bg-[#3c1f1b]" />
                    </View>
                  </View>
                  <View className="mt-5 flex-row justify-between items-center">
                    <View className="w-1/4" />
                    {renderProgressBarContainer()}
                    <Pressable
                      onPress={() =>
                        navigation.navigate('TreeProductionLevelHealth', { treeId: treeId })
                      }
                      className="px-2 mt-1 w-1/4">
                      <AddButton />
                    </Pressable>
                  </View>
                  <Text className={`${text({ type: 'b14' })} text-center mt-2`}>
                    Hourly Production
                  </Text>
                  <View className="mt-5 items-center px-8 mb-5">
                    <Pressable onPress={handleHarvest} disabled={TreeData?.level === 0}>
                      {TreeData?.level > 0 ? <HarvestButtonFilled /> : <HarvestButtonEmpty />}
                    </Pressable>
                    <Text
                      className={`${text({
                        type: 'r10',
                      })} pt-4 text-center text-black font-Regular`}>
                      You can harvest every 1 hour. Production will stop when cap is reached and
                      will only continue when you harvest.
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </>
        )
      )}
    </Screen>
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
  return (
    <Image
      source={require('../../../../assets/images/seedling.png')}
      style={{ height: 150, width: 100, marginTop: -50 }}
      className="h-50 w-50"
    />
  );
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
      style={{ height: 250, width: 230, marginTop: -155, marginLeft: -60 }}
    />
  );
};

const Level_4 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/tree.png')}
      // className="bg-red h-38 w-32"
      style={{ height: 250, width: 240, marginTop: -150, marginLeft: -65 }}
    />
  );
};

const Level_5 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/tree_with_flowers.png')}
      style={{ height: 250, width: 240, marginTop: -155, marginLeft: -65 }}
    />
  );
};

const Level_6 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/tree_with_fruit.png')}
      style={{ height: 250, width: 240, marginTop: -155, marginLeft: -65 }}
    />
  );
};

const Level_7 = () => {
  return (
    <Image
      resizeMode="contain"
      source={require('../../../../assets/images/fully_grown_tree.png')}
      style={{ height: 250, width: 240, marginTop: -155, marginLeft: -65 }}
    />
  );
};
