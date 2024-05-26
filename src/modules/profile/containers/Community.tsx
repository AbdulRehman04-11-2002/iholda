import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { height, units } from '../../../utils/helpers';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import TreeSeedModal from '../components/friendTree/TreeSeedModal';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AppModalSingleBtn from '../../../components/AppModalSingleBtn';
import React, { useEffect, useState } from 'react';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { selectUser } from '../../../store/userDataSlice';

type Props = {
  count: number;
  title: string;
  subTitle: string;
  onPress?: () => void;
  k?: boolean;
  percent?: boolean;
};

export const formatNumberInUnits = (number: number) => {
  const removeTrailingZero = (formattedStr: string) =>
    formattedStr.endsWith('.0') ? formattedStr.slice(0, -2) : formattedStr;
  let formattedNumber = '';
  if (number < 1000) {
    formattedNumber = number.toFixed(1);
  } else if (number < 1000000) {
    formattedNumber = (number / 1000).toFixed(1) + 'k';
  } else {
    formattedNumber = (number / 1000000).toFixed(1) + 'M';
  }

  if (formattedNumber.includes('k') || formattedNumber.includes('M')) {
    const [value, unit] = formattedNumber.split(/(k|M)/);
    return removeTrailingZero(value) + unit;
  } else {
    return removeTrailingZero(formattedNumber);
  }
};

const CommunityItem = ({ count, title, subTitle, onPress, k, percent }: Props) => (
  <Pressable
    onPress={onPress}
    className="bg-slate-600 flex-row items-center px-6 py-5 rounded-xl justify-between mb-4">
    <View className="flex-row items-center">
      <View className=" min-w-[24px] min-h-[24px]' : 'w-[24px] h-[24px] justify-center items-center px-2 bg-saffron rounded-full mr-3">
        <Text className={text({ class: 'text-black' })}>
          {count}
          {/* {k && 'K'}
          {percent && '%'} */}{' '}
        </Text>
      </View>
      <View>
        <Text className={text({ class: 'text-white' })}>{title}</Text>
        <Text className={text({ class: 'text-white-o-60' })}>{subTitle}</Text>
      </View>
    </View>
    <View>
      <Icons.CaretRightIcon />
    </View>
  </Pressable>
);

const Community = ({ cp = 0, lastcp = 0, otherUser = false }: any) => {
  console.log('🚀 ~ Community ~ otherUser:', otherUser);

  const navigation: any = useNavigation();
  const route = useRoute();
  const { depositModalVisible }: any = route?.params || {};

  const [modalVisible, setModalVissible] = useState(false);
  const [modalVisible1, setModalVissible1] = useState(false);
  const [activityStatus, setActivityStatus] = useState<any>();
  const [viewTreesScreen, setViewTreesScreen] = useState(true);

  const { user }: any = useSelector(userSelector);
  const userData = useSelector(selectUser);
  const [depositDeletedModalVisible, setDepositDeletedModalVisible] = useState(false);
  const [userAlreadyMeet, setUserAlreadyMeet] = useState(false);
  const [TreeData, setTreeData] = useState([]);
  const [otherUserTreeData, setOtherUserTreeData] = useState<any>();
  console.log('🚀 ~ Community ~ otherUserTreeData:', user);

  const handleClose = () => {
    setDepositDeletedModalVisible(false);
  };

  useEffect(() => {
    getTreeData();
    if (!!otherUser) {
      getFriendTreeData();
    }
  }, []);

  useEffect(() => {
    if (depositModalVisible) {
      setDepositDeletedModalVisible(true);
    }
  }, [depositModalVisible]);

  useEffect(() => {
    getLast7daysMet();
  }, []);

  useEffect(() => {
    getData();
  }, [user, otherUser]);

  const getFriendTreeData = async () => {
    if (!!otherUser) {
      try {
        const response: any = await Api.GetFriendsTreeData(otherUser?._id);
        console.log('~ startTree ~ response33:', response);
        setOtherUserTreeData(response?.data);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Something went wrong try again.',
        });
      }
    }
  };

  const getTreeData = async () => {
    try {
      const response: any = await Api.GetTrees(); //UC
      setTreeData(response?.data?.trees);
      console.log('responsetreeget', response?.data?.trees);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Something went wrong try again.',
      });
    }
  };

  const handleModal = async () => {
    if (userAlreadyMeet) {
      setModalVissible1(!modalVisible1);
    } else {
      const response: any = await Api.startFriendTree(otherUser?._id);
      console.log('🚀 ~ startTree ~ response2:', response);
      if (response?.statusCode === 200) {
        setModalVissible(!modalVisible);
      }
    }
  };
  const getData = async () => {
    try {
      if (otherUser) {
        const res: any = await Api.getUserActivityStatus(otherUser?._id);
        console.log('🚀 ~ getData ~ res1:', res);
        setActivityStatus(res?.data);
        return;
      }
      const res: any = await Api.getUserActivityStatus(user?._id);
      console.log('🚀 ~ getData ~ res2:invited by', res?.data, otherUser);
      setActivityStatus(res?.data);
    } catch (error) {
      console.log('🚀 ~ getData ~ error:', error);
    }
  };

  const handleScreen = (screen: string, params?: any) => {
    if (!!params) {
      navigation.navigate(screen, params);
      return;
    }
    navigation.navigate(screen);
  };

  const getLast7daysMet = async () => {
    try {
      console.log('test');
      const response: any = await Api.getAlreadyMetLast7Days(user?._id, otherUser?._id);
      console.log('🚀 ~ getLast7daysMet ~ reponse:', response);
      if (response?.data?.met === true) {
        setUserAlreadyMeet(true);
      }
    } catch (error) {
      if (error) {
        setUserAlreadyMeet(false);
      }
      console.log('🚀 ~ getLast7daysMet ~ error:', error);
    }
  };

  const startTree = async () => {
    const response: any = await Api.startFriendTree(otherUser?._id);
    console.log('🚀 ~ startTree ~ response:', response);
    if (response?.statusCode === 200) {
      navigation.navigate('FreindTree', {
        otherUser,
      });
      setModalVissible1(false);
    }
  };

  const handleBalanceClick = () => {
    navigation.navigate('FreindTreeCalculateScreen');
  };

  const handleCapacityClick = () => {
    // navigation.navigate('FreindTreeCalculateScreen');
  };

  const getNumberOfDaysPassed = () => {
    const createdAtDate: any = new Date(otherUserTreeData?.createdAt);
    const currentDate: any = new Date();

    if (!createdAtDate) {
      return '';
    }

    // Calculate the difference in time
    const timeDifference = currentDate - createdAtDate;

    // Convert time difference from milliseconds to days
    const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    return daysDifference;
  };

  const getTreeImgSrcFromLevel = (health: any) => {
    const TREE_LEVEL =
      health < 300
        ? 0
        : health < 400
        ? 1
        : health < 500
        ? 2
        : health < 600
        ? 3
        : health < 700
        ? 4
        : health < 800
        ? 5
        : health < 900
        ? 6
        : health < 1000
        ? 7
        : -1;

    return getTreeImgSrcImgFromLevel(TREE_LEVEL); // Add return statement to return the result
  };

  const getTreeImgSrcImgFromLevel = (TREE_LEVEL: any) => {
    switch (TREE_LEVEL) {
      case 0:
        return require('../../../../assets/images/baby_seed.png');
      case 1:
        return require('../../../../assets/images/seedling.png');
      case 2:
        return require('../../../../assets/images/vegetative.png');
      case 3:
        return require('../../../../assets/images/plant.png');
      case 4:
        return require('../../../../assets/images/tree.png');
      case 5:
        return require('../../../../assets/images/tree_with_flowers.png');
      case 6:
        return require('../../../../assets/images/tree_with_fruit.png');
      case 7:
        return require('../../../../assets/images/fully_grown_tree.png');
      default:
        return require('../../../../assets/images/baby_seed.png');
    }
  };

  const handleOpenTreeOtherUser = () => {
    navigation.navigate('HealthFriendTree', { treeId: otherUserTreeData?._id, friend: otherUser });
  };

  const handleOpenTreeCurrentUser = (tree: any) => {
    const treeId: any = tree?._id;
    navigation.navigate('HealthFriendTree', { treeId, friend: tree?.friend });
  };

  return (
    <>
      {
        <>
          {viewTreesScreen ? (
            !!otherUser ? (
              <View className="px-4 py-4 w-full">
                <View className="flex-row items-center justify-between w-full">
                  <View className="justify-center items-center">
                    <Pressable onPress={() => setViewTreesScreen(false)}>
                      <View
                        style={{ height: units.vw * 20, width: units.vw * 20 }}
                        className="bg-slate-800 rounded-full justify-center items-center">
                        <View
                          style={{
                            height: units.vw * 15,
                            width: units.vw * 15,
                            borderWidth: 2,
                            borderColor: '#01ff30',
                          }}
                          className="rounded-full justify-center items-center">
                          <View className="flex-row items-center">
                            <Text className={text({ type: 'b12', class: 'text-white' })}>
                              {formatNumberInUnits(cp)}
                            </Text>
                            <View className="items-center justify-center">
                              <Icons.GreenTriangleIcon width={15} height={6} />
                              <Text className={text({ class: 'text-white text-[8px]' })}>
                                +{formatNumberInUnits(lastcp)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                    <Text className="mt-2 text-gray-400 text-[14px] text-center w-24">
                      Community Points
                    </Text>
                  </View>
                  <View className="justify-center items-center">
                    <View
                      style={{ height: units.vw * 20, width: units.vw * 20 }}
                      className="border-4 border-gray-400 rounded-full justify-center items-center">
                      <View className="rounded-full justify-center items-center">
                        <View className="flex-row items-center gap-1">
                          <Image
                            source={require('../../../../assets/images/apple.png')}
                            className="w-4 h-5"
                          />
                          <Text className={text({ type: 'b12', class: 'text-gray-400' })}>
                            {otherUserTreeData ? otherUserTreeData?.harvestingApples : 0}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text className="mt-2 text-gray-400 text-[16px] text-center w-24">
                      Total Harvest
                    </Text>
                  </View>
                  <View className="justify-center items-center">
                    <View
                      style={{ height: units.vw * 20, width: units.vw * 20 }}
                      className="bg-green-400 rounded-full justify-center items-center">
                      <View className="rounded-full justify-center items-center">
                        <View className="items-center gap-1">
                          <Text className={text({ type: 'b14', class: 'text-white font-black' })}>
                            {otherUserTreeData?.health}
                          </Text>
                          <Text className={text({ type: 'b10', class: 'text-white' })}>
                            Lv.{otherUserTreeData?.level}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text className="mt-2 text-gray-400 text-[16px] text-center w-24">
                      Tree health
                    </Text>
                  </View>
                </View>
                <View className="items-center mt-24">
                  <View className="items-center">
                    <Image
                      style={{ height: 150, width: 120 }}
                      source={getTreeImgSrcFromLevel(otherUserTreeData?.health)}
                    />
                    <Text className={text({ type: 'r12', class: 'mt-2 text-gray-500' })}>
                      You both planted this tree : {getNumberOfDaysPassed()} days ago
                    </Text>
                  </View>
                  <View className="items-center mt-8">
                    <View className="flex-row justify-center">
                      <View className="w-8 h-8 rounded-full border-[3px] border-green-700 relative -right-1 items-center justify-center overflow-hidden bg-white">
                        <Image
                          source={{ uri: getImageLink(user?.photo?.mediaId) }}
                          className="h-full w-full"
                        />
                      </View>
                      <View className="w-8 h-8 rounded-full border-[3px] border-green-700 relative -left-1 items-center justify-center overflow-hidden bg-white">
                        <Image
                          source={{ uri: getImageLink(otherUser?.photo?.mediaId) }}
                          className="h-full w-full"
                        />
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={handleOpenTreeOtherUser}
                      className="mt-3 bg-green-400 px-20 py-3 rounded-full">
                      <Text className={text({ type: 'r16', class: 'text-white' })}>Open tree</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ) : (
              <View className="w-full">
                <View className="flex-row justify-between px-5">
                  <Text className={text({ type: 'b20', class: 'text-slate-400 mb-4' })}>
                    Total{'\n'}
                    Community points
                  </Text>
                  {user?.isPlasticAgent && !otherUser && (
                    <Pressable
                      className="bg-[#01d24e] p-4 rounded-full items-center justify-center"
                      onPress={() => navigation.navigate('PlasticActivityScreen')}>
                      <Text className="text-white text-sm">Agent</Text>
                    </Pressable>
                  )}
                </View>
                <View className="justify-center items-center">
                  <Pressable onPress={() => setViewTreesScreen(true)}>
                    <View
                      style={{ height: units.vw * 60, width: units.vw * 60 }}
                      className="bg-slate-800 rounded-full justify-center items-center">
                      <View
                        style={{
                          height: units.vw * 45,
                          width: units.vw * 45,
                          borderWidth: 4,
                          borderColor: '#01ff30',
                        }}
                        className="rounded-full justify-center items-center">
                        <View className="flex-row items-center">
                          <Text className={text({ type: 'b30', class: 'text-white' })}>
                            {formatNumberInUnits(cp)}
                          </Text>
                          <View className="ml-2">
                            <Icons.GreenTriangleIcon />
                            <Text className={text({ type: 'm12', class: 'text-white' })}>
                              +{formatNumberInUnits(lastcp)}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                </View>
                <View className="mt-5 mb-8">
                  {/* <Text className={text({ type: 'r12', class: 'text-black-o-30 text-center' })}>
          Level <Text className={text({ type: 'b26', class: 'text-black' })}>Bronze 👍</Text>
        </Text> */}
                  <Text
                    className={text({
                      type: 'r13',
                      class: 'text-black px-7 text-center mt-3',
                    })}
                    style={{ color: '#938f9f' }}>
                    Total community points are based on the below activities.
                  </Text>
                </View>
                <View className="px-5">
                  <CommunityItem
                    title="Plastics"
                    subTitle="Total plastic rescued"
                    k={true}
                    count={activityStatus?.plasticRescued}
                    onPress={() => handleScreen('PlasticRescue', { user2: otherUser })}
                  />
                  <CommunityItem
                    title="Meetups"
                    subTitle="Meet friends to increase your CPs"
                    count={activityStatus?.metCount}
                    onPress={() => handleScreen('Meetups', { user2: otherUser })}
                  />
                  <CommunityItem
                    title="Verification"
                    subTitle="Verify your account"
                    count={activityStatus?.verificationStatus}
                    onPress={() => handleScreen('Verification', { user2: otherUser })}
                  />
                  <CommunityItem
                    title="Restaurant reviews"
                    subTitle="Review local restaurants to gain CP"
                    count={0}
                    onPress={() => handleScreen('CommunityWork')}
                  />

                  <CommunityItem
                    title="Give reference"
                    subTitle="Help your friends pass basic verification"
                    count={0}
                    onPress={() => handleScreen('Campaigns')}
                  />
                </View>
                <View className="px-4 py-4 flex-row items-center justify-between w-full">
                  <View className="justify-center items-center">
                    <Pressable
                    // onPress={()=>setViewTreesScreen(false)}
                    >
                      <View
                        style={{ height: units.vw * 20, width: units.vw * 20 }}
                        className="bg-slate-800 rounded-full justify-center items-center">
                        <View
                          style={{
                            height: units.vw * 15,
                            width: units.vw * 15,
                            borderWidth: 2,
                            borderColor: '#01ff30',
                          }}
                          className="rounded-full justify-center items-center">
                          <View className="flex-row items-center">
                            <Text className={text({ type: 'b12', class: 'text-white' })}>
                              {formatNumberInUnits(cp)}
                            </Text>
                            <View className="items-center justify-center">
                              <Icons.GreenTriangleIcon width={15} height={6} />
                              <Text className={text({ class: 'text-white text-[8px]' })}>
                                +{formatNumberInUnits(lastcp)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                    <Text className="mt-2 text-gray-400 text-[14px] text-center w-24">
                      Community Points
                    </Text>
                  </View>
                  <View className="justify-center items-center">
                    <Pressable onPress={handleBalanceClick}>
                      <View
                        style={{ height: units.vw * 20, width: units.vw * 20 }}
                        className="border-4 border-gray-400 rounded-full justify-center items-center">
                        <View className="rounded-full justify-center items-center">
                          <View className="flex-row items-center gap-2">
                            <Image
                              source={require('../../../../assets/images/apple.png')}
                              className="w-4 h-5"
                            />
                            <Text className={text({ type: 'b12', class: 'text-gray-400' })}>
                              {user?.appleCount || 0}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                    <Text className="mt-2 text-gray-400 text-[16px] text-center w-24">Balance</Text>
                  </View>
                  <View className="justify-center items-center">
                    <Pressable onPress={handleCapacityClick}>
                      <View
                        style={{ height: units.vw * 20, width: units.vw * 20 }}
                        className="border-4 border-gray-400 rounded-full justify-center items-center">
                        <View className="rounded-full justify-center items-center">
                          <View className="flex-row items-center gap-1">
                            <Text className={text({ type: 'b12', class: 'text-gray-400' })}>
                              20/1500
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                    <Text className="mt-2 text-gray-400 text-[16px] text-center w-24">
                      Capacity
                    </Text>
                  </View>
                </View>
                <View className="bg-[#0e3902] p-2 flex-row flex-wrap justify-between gap-1">
                  {TreeData?.map((item: any) => {
                    const haveLevels = item?.level !== null && item?.level !== 'null';
                    return (
                      <View
                        className={`h-44 border border-dashed border-white bg-[#537c2b]`}
                        style={{ width: '32%' }}>
                        {!haveLevels ? (
                          <View className="items-center justify-center h-full">
                            <AntDesign name="plus" size={50} color="#92ac79" />
                          </View>
                        ) : (
                          // ) : item.image === 'tree' || item?.image === 'tree-seed' ? (
                          //   <View className={`w-full bg-[#537c2b] items-center justify-center h-full`}>
                          //     <Text
                          //       className={text({
                          //         type: 'r14',
                          //         class: 'text-white absolute top-1 right-1',
                          //       })}>
                          //       Lv2
                          //     </Text>
                          //     <Image
                          //       source={
                          //         item?.image === 'tree-seed'
                          //           ? require('../../../../assets/images/Seed.png')
                          //           : require('../../../../assets/images/Big_tree.png')
                          //       }
                          //       className={item?.image === 'tree-seed' ? 'w-10 h-12' : 'w-24 h-28'}
                          //     />
                          //     <View className="absolute left-1 bottom-1 flex-row items-center gap-2">
                          //       <View className="w-6 h-6 rounded-full border-[1px] border-white relative -right-1 items-center justify-center overflow-hidden bg-white">
                          //         <Image
                          //           source={require('../../../../assets/images/girl-image.png')}
                          //           className="h-full w-full"
                          //         />
                          //       </View>
                          //       <Text className={text({ type: 'r12', class: 'text-white' })}>
                          //         @username
                          //       </Text>
                          //     </View>
                          //   </View>
                          <>
                            <Pressable onPress={() => handleOpenTreeCurrentUser(item)}>
                              <View className={`h-1/2 w-full bg-[#537c2b]`}>
                                {haveLevels && (
                                  <Text
                                    className={text({
                                      type: 'r14',
                                      class: 'text-white absolute top-1 right-1',
                                    })}>
                                    Lv {item?.level}
                                  </Text>
                                )}
                              </View>
                              <View className={`h-1/2 w-full bg-orange-950 items-center`}>
                                <View
                                  className={`${
                                    item?.image === 'seed'
                                      ? 'w-10 h-12 rounded-b-full'
                                      : 'w-10 h-4 rounded-bl-3xl rounded-br-xl'
                                  } bg-[#292d32] items-center`}>
                                  <Image
                                    source={getTreeImgSrcFromLevel(item?.health)}
                                    className={` ${
                                      item?.image === 'seed'
                                        ? 'w-8 h-14 bottom-4'
                                        : 'w-8 h-16 bottom-8'
                                    }  relative`}
                                  />
                                </View>
                                <View className="absolute left-1 bottom-1 flex-row items-center gap-2">
                                  <View className="w-6 h-6 rounded-full border-[1px] border-white relative -right-1 items-center justify-center overflow-hidden bg-white">
                                    <Image
                                      source={{ uri: getImageLink(item?.friend?.photo?.mediaId) }}
                                      className="h-full w-full"
                                    />
                                  </View>
                                  <Text className={text({ type: 'r12', class: 'text-white' })}>
                                    {item?.friend?.userName}
                                  </Text>
                                </View>
                              </View>
                            </Pressable>
                          </>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            )
          ) : (
            <View className="flex-1 bg-white pt-6 px-6" style={{ minHeight: height + 200 }}>
              {otherUser && (
                <View className="items-center justify-center pt-5 gap-5">
                  <Text className="text-[#787878] text-[16px] font-[700]">Community Points</Text>
                  {userAlreadyMeet && (
                    <View className="flex-row items-center justify-center">
                      <View className="border-[2px] border-[#38c255] py-1 px-3 rounded-full">
                        <Image
                          source={require('../../../../assets/images/Seed.png')}
                          className="w-8 h-8"
                        />
                      </View>
                      <Text className="ml-2 font-black">1x</Text>
                    </View>
                  )}
                  <Pressable className="mt-5 items-center" onPress={handleModal}>
                    <View
                      className={`${
                        userAlreadyMeet ? 'bg-[#117025]' : 'bg-[#707070]'
                      } py-4 px-8 rounded-full`}>
                      <Text className={`${text({ type: 'l16' })} text-white tracking-wider`}>
                        Start a tree with <Text className="font-black">{otherUser?.userName}</Text>
                      </Text>
                    </View>
                  </Pressable>
                </View>
              )}
              <TreeSeedModal
                visible={modalVisible}
                onClose={() => setModalVissible(false)}
                modalHeading="No seed!"
                modalText="You only get a seed when you meet this user physically. You can borrow a seed together till you meet each other."
                buttonText="Meet user"
                buttonText1="Borrow seed"
                onPressButton={() => navigation.navigate('MomentsStack')}
                onPressButton1={() => {
                  navigation.navigate('BorrowSeed', {
                    otherUser,
                  });
                  setModalVissible(false);
                }}
              />
              <TreeSeedModal
                visible={modalVisible1}
                onClose={() => setModalVissible(false)}
                modalHeading="Start a Tree"
                modalText={`Are you sure you want to start a friend tree with ${otherUser?.userName}?`}
                buttonText="Cancel"
                buttonText1="Yes"
                onPressButton={() => setModalVissible1(false)}
                onPressButton1={startTree}
              />
              <AppModalSingleBtn
                btnTxt="Close"
                visible={depositDeletedModalVisible}
                setVisible={setDepositDeletedModalVisible}
                onPressBtn={handleClose}
                text={'Pending deposit deleted'}
              />
            </View>
          )}
        </>
      }
    </>
  );
};

export default Community;
