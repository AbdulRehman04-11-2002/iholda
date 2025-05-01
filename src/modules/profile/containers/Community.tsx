import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { height, units } from '../../../utils/helpers';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import TreeSeedModal from '../components/friendTree/TreeSeedModal';
import AntDesign from 'react-native-vector-icons/AntDesign';
import IonIcons from 'react-native-vector-icons/Ionicons'
import AppModalSingleBtn from '../../../components/AppModalSingleBtn';
import React, { useEffect, useState } from 'react';
import Api from '../../../services/Api';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { selectUser } from '../../../store/userDataSlice';
import CommunityPoints from '../components/CommunityPoints';
import { Harvest, TreeHealth } from '../components/friendTree/HarvestTreeHealth';
import Toast from 'react-native-toast-message';

type Props = {
  count: number;
  title: string;
  subTitle: string;
  onPress?: () => void;
  k?: boolean;
  percent?: boolean;
  otherUser?: any
};

export const formatNumberInUnits = (number: any) => {
  const removeTrailingZero = (formattedStr: string) =>
    formattedStr?.endsWith('.0') ? formattedStr?.slice(0, -2) : formattedStr;

  if (typeof number !== 'number' || isNaN(number)) {
    return '0';
  }

  let formattedNumber = '';
  if (number < 1000) {
    formattedNumber = number?.toFixed(1);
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

const CommunityItem = ({ count, title, subTitle, onPress, k, percent, otherUser}: Props) => (
  <Pressable
    onPress={onPress}
    className="bg-slate-600 flex-row items-center px-6 py-5 rounded-xl justify-between mb-4">
    <View className="flex-row items-center">
      <View className={`w-8 h-8 justify-center items-center ${otherUser ? 'bg-[#00F635]' : 'bg-saffron'}  rounded-full mr-3`}>
        <Text className={text({ class: 'text-black' })}>{count}</Text>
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

const Community = () => {
  const navigation: any = useNavigation();
  const route = useRoute();
  const { depositModalVisible }: any = route?.params || {};
  const { cp , lastcp, otherUser } = route.params || {};
  const [startTreeModalVisible, setStartTreeModalVisible] = useState(false);
  const [borrowSeedModalVisible, setBorrowSeedModalVisible] = useState(false);
  const [activityStatus, setActivityStatus] = useState<any>();
  const { user }: any = useSelector(userSelector);
  const [depositDeletedModalVisible, setDepositDeletedModalVisible] = useState(false);
  const [userAlreadyMeet, setUserAlreadyMeet] = useState(false);
  const [TreeData, setTreeData] = useState([]);
  const [otherUserTreeData, setOtherUserTreeData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [metcheckloading, setMetCheckLoading] = useState(false);
  const handleClose = () => {
    setDepositDeletedModalVisible(false);
  };

  useEffect(() => {
    if (user) {
      getTreeData();
    }
    if (!!otherUser) {
      getFriendTreeData();
    }
  }, []);

  useEffect(() => {
    if (depositModalVisible) {
      setDepositDeletedModalVisible(true);
    }
  }, [depositModalVisible]);

  // useEffect(() => {
  //   getLast7daysMet();
  // }, []);
  useFocusEffect(
    React.useCallback(() => {
      getLast7daysMet();
    }, [])
  );

  useEffect(() => {
    getData();
  }, [user, otherUser]);

  const getFriendTreeData = async () => {
    if (!!otherUser) {
      try {
        setLoading(true);
        const response: any = await Api.GetFriendsTreeData(otherUser?._id);
        // console.log('~ startTree ~ response33:', JSON.stringify(response, null, 2));
        setOtherUserTreeData(response?.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const getTreeData = async () => {
    try {
      setLoading(true);
      const response: any = await Api.GetTrees(); //UC
      setTreeData(response?.data?.trees);
      // console.log('responsetreeget', response?.data?.trees);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTreeModal = async () => {
    if (userAlreadyMeet) {
      setStartTreeModalVisible(true);
    } else {
      setBorrowSeedModalVisible(true);
    }
  };

  const getData = async () => {
    try {
      if (otherUser) {
        console.log(otherUser, 'other')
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
      navigation.navigate(screen, (params ? {user2:otherUser} : {}));
      return;
    }
    navigation.navigate(screen);
  };

  const getLast7daysMet = async () => {
    try {
      setMetCheckLoading(true);
      const response: any = await Api.getAlreadyMetLast7Days(user?._id, otherUser?._id);
      console.log('🚀 ~ getLast7daysMet ~ reponse:', response);
      if (response?.data?.met === true) {
        setUserAlreadyMeet(true);
        setMetCheckLoading(false);
      }
    } catch (error) {
      if (error) {
        setUserAlreadyMeet(false);
        setMetCheckLoading(false);
      }
      console.log('🚀 ~ getLast7daysMet ~ error:', error);
    } finally {
      setMetCheckLoading(false);
    }
  };

  const startTree = async () => {
    try {
      const response: any = await Api.startFriendTree(otherUser?._id);
      console.log('🚀 ~ startTree ~ response:', response);
      if (response?.statusCode === 200) {
        setStartTreeModalVisible(false);
        navigation.navigate('FreindTree', {
          otherUser,
        });
      }
    } catch (error: any) {
      let errorMessageObject;
      try {
        errorMessageObject = JSON.parse(error?.message);
      } catch (parseError) {
        console.log('Failed to parse error message:', parseError);
      }
      if (errorMessageObject?.message === 'A tree already exists between this user and friend') {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'A tree already exists between you and your friend',
        });
        setStartTreeModalVisible(false);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Unexpected error occurred',
        });
      }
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
      health <= 300
        ? 0
        : health <= 400
        ? 1
        : health <= 500
        ? 2
        : health <= 600
        ? 3
        : health <= 700
        ? 4
        : health <= 800
        ? 5
        : health <= 900
        ? 6
        : health > 900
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
    navigation.navigate('HealthFriendTree', {
      treeId,
      friend: tree?.friend?._id === user?._id ? tree?.user : tree?.friend,
    });
  };
  console.log('activityStatus', activityStatus);

  return (
    <>
      {
        <>
          {!!otherUser ? (
            <ScrollView>
              <View className="w-full flex-row items-center justify-center py-4 px-4 bg-white">
      {/* Left: Back button */}
      <TouchableOpacity 
        onPress={()=> navigation.goBack()}
        className="absolute left-4 z-10"
      >
        <IonIcons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      
      {/* Center: Username */}
      <View className="flex-1 items-center">
        <Text className="text-lg font-medium">{otherUser?.userName}</Text>
      </View>
    </View>
              <View className="flex-1 bg-white pt-6 px-6" style={{}}>
                <View className="items-center justify-center pt-5 space-y-5">
                <Text className={text({ type: 'b20', class: 'text-[#94aabc] font-bold mb-4' })}>
                  
                  Community points
                 </Text>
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
                  {/* <Text className="text-[#787878] text-[16px] font-[700]"></Text> */}
                  {!loading ? (
                    !otherUserTreeData?.seedAcceptedDate ? (
                      <>
                        {!metcheckloading ? (
                          <>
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
                            {/* <Pressable className="mt-5 items-center" onPress={handleStartTreeModal}>
                              <View
                                className={`${
                                  userAlreadyMeet ? 'bg-[#117025]' : 'bg-[#707070]'
                                } py-4 px-8 rounded-full`}>
                                <Text
                                  className={`${text({ type: 'l16' })} text-white tracking-wider`}>
                                  Start a tree with{' '}
                                  <Text className="font-black">{otherUser?.userName}</Text>
                                </Text>
                              </View>
                            </Pressable> */}
                            <View className="mt-0 mb-0">
                        <Text
                          className={text({
                            type: 'r13',
                            class: 'text-black px-4 text-center mt-3',
                          })}
                          style={{ color: '#938f9f' }}>
                         Community points help to check users reputation on the iHolda platform & it’s calculated based on the below activities.
                        </Text>
                      </View>
                          </>
                        ) : (
                          <ActivityIndicator color="black" />
                        )}
                      </>
                    ) : (
                      <View className="mt-5 mb-8">
                        <Text
                          className={text({
                            type: 'r13',
                            class: 'text-black px-7 text-center mt-3',
                          })}
                          style={{ color: '#938f9f' }}>
                         Community points help to check users reputation on the iHolda platform & it’s calculated based on the below activities.
                        </Text>
                      </View>
                    )
                  ) : (
                    <ActivityIndicator color="black" />
                  )}
                </View>
                <View className="pt-5">
                  {/* <CommunityItem
                    title="Plastics"
                    subTitle="Total plastic rescued"
                    k={true}
                    count={activityStatus?.plasticRescued}
                    onPress={() => handleScreen('PlasticRescue', otherUser ? otherUser : false)}
                  /> */}
                    <CommunityItem
                    otherUser={otherUser}
                    title="Verification"
                    subTitle="Verify your account"
                    count={activityStatus?.verificationStatus}
                    onPress={() => handleScreen('Verification', otherUser ? otherUser : false)}
                  />
                  <CommunityItem
                    otherUser={otherUser}
                    title="Activity"
                    subTitle="Meet friends to increase your CPs"
                    count={activityStatus?.metCount}
                    onPress={() => handleScreen('Meetups', otherUser ? otherUser : false)}
                  />
                  <CommunityItem
                    otherUser={otherUser}
                    title="Meetups"
                    subTitle="Meet friends to increase your CPs"
                    count={activityStatus?.metCount}
                    onPress={() => handleScreen('Meetups', otherUser ? otherUser : false)}
                  />
                  <CommunityItem
                    otherUser={otherUser}
                    title="Reviews"
                    subTitle="Review local restaurants to gain CP"
                    count={0}
                    onPress={() => handleScreen('CommunityWork', otherUser ? otherUser : false)}
                  />
                  <CommunityItem
                    otherUser={otherUser}
                    title="Give reference"
                    subTitle="Help your friends pass basic verification"
                    count={0}
                    onPress={() => handleScreen('Campaigns', otherUser ? otherUser : false)}
                  />
                </View>
              </View>
              {otherUserTreeData && otherUserTreeData?.seedAcceptedDate ? (
                <View className="px-4 py-4 w-full">
                  <View className="flex-row items-center justify-between w-full">
                    <CommunityPoints cp={cp} lastcp={lastcp} extraHeadingClass="text-[12px]" />
                    <Harvest harvestingApples={otherUser?.appleCount} isOwnProfile={!otherUser} />
                    <TreeHealth
                      health={otherUserTreeData?.health}
                      level={otherUserTreeData?.level}
                    />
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
                        <Text className={text({ type: 'r16', class: 'text-white' })}>
                          Open tree
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 20,
                  }}>
                  {loading ? <ActivityIndicator size="large" color="black" /> : null}
                </View>
              )}
            </ScrollView>
          ) : !otherUser ? (
            <ScrollView className="w-full">
              <View className="w-full flex-row items-center justify-center py-4 px-4 bg-white">
      {/* Left: Back button */}
      <TouchableOpacity 
        onPress={()=> navigation.goBack()}
        className="absolute left-4 z-10"
      >
        <IonIcons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      
      {/* Center: Username */}
      <View className="flex-1 items-center">
        <Text className="text-lg font-medium">{user?.userName}</Text>
      </View>
    </View>
              <View className="flex-row justify-center items-center px-5 pt-4">
                <Text className={text({ type: 'b20', class: 'text-[#94aabc] font-bold mb-4' })}>
                  
                 Your Community points
                </Text>
                {user?.isPlasticAgent && (
                  <Pressable
                    className="bg-[#01d24e] p-4 rounded-full items-center justify-center"
                    onPress={() => navigation.navigate('PlasticActivityScreen')}>
                    <Text className="text-white text-sm">Agent</Text>
                  </Pressable>
                )}
              </View>
              <CommunityPoints
                cp={cp}
                lastcp={lastcp}
                width={60}
                innerWidth={45}
                extraHeadingClass="text-[20px] font-bold"
              />
              <View className="mt-0 mb-8">
                <Text
                  className={text({
                    type: 'r13',
                    class: 'text-black px-8 text-center mt-3',
                  })}
                  style={{ color: '#938f9f' }}>
                  Community points help to check users reputation on the iHolda platform & it’s calculated based on the below activities.
                </Text>
              </View>
              <View className="px-5">
                {/* <CommunityItem
                  title="Plastics"
                  subTitle="Total plastic rescued"
                  k={true}
                  count={activityStatus?.plasticRescued}
                  onPress={() => handleScreen('PlasticRescue')}
                /> */}
                <CommunityItem
                  title="Verification"
                  subTitle="Verify your account"
                  count={activityStatus?.verificationStatus}
                  onPress={() => handleScreen('Verification')}
                />
                 <CommunityItem
                    title="Activity"
                    subTitle="Meet friends to increase your CPs"
                    count={activityStatus?.metCount}
                    onPress={() => handleScreen('Meetups')}
                  />
                    <CommunityItem
                  title="Meetups"
                  subTitle="Meet friends to increase your CPs"
                  count={activityStatus?.metCount}
                  onPress={() => handleScreen('Meetups')}
                />
                <CommunityItem
                  title="Reviews"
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
              {TreeData && TreeData.length > 0 && (
                <View className="px-4 py-4 flex-row items-center justify-between w-full">
                  <CommunityPoints cp={cp} lastcp={lastcp} extraHeadingClass="text-[12px]" />
                  <Harvest
                    harvestingApples={user?.appleCount || 0}
                    isOwnProfile={!otherUser}
                    title="Balance"
                  />
                  <View className="justify-center items-center">
                    <Pressable onPress={handleCapacityClick}>
                      <View
                        style={{ height: units.vw * 20, width: units.vw * 20 }}
                        className="border-4 border-gray-400 rounded-full justify-center items-center">
                        <View className="rounded-full justify-center items-center">
                          <View className="flex-row items-center gap-1">
                            <Text className={text({ type: 'b12', class: 'text-[#707171]' })}>
                              20/1500
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                    <Text className="mt-2 text-[#707171] text-[12px] text-center w-24">
                      Capacity
                    </Text>
                  </View>
                </View>
              )}
              {TreeData && TreeData.length > 0 ? (
                <View className="bg-[#0e3902] p-2 flex-row flex-wrap gap-1">
                  {TreeData?.map((item: any) => {
                    const haveLevels = item?.level !== null && item?.level !== 'null';
                    return (
                      <View
                        key={item._id}
                        className={`h-44 border border-dashed border-white bg-[#537c2b]`}
                        style={{ width: '32%' }}>
                        {!haveLevels ? (
                          <View className="items-center justify-center h-full">
                            <AntDesign name="plus" size={50} color="#92ac79" />
                          </View>
                        ) : (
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
                                  }  items-center`}>
                                  <Image
                                    source={getTreeImgSrcFromLevel(item?.health)}
                                    className={` ${
                                      item?.image === 'seed'
                                        ? 'w-10 h-14 bottom-4'
                                        : 'w-10 h-16 bottom-8'
                                    }  relative`}
                                  />
                                </View>
                                <View className="absolute left-1 bottom-1 flex-row items-center gap-2">
                                  <View className="w-6 h-6 rounded-full border-[1px] border-white relative -right-1 items-center justify-center overflow-hidden bg-white">
                                    <Image
                                      source={{
                                        uri: getImageLink(
                                          item.friend?._id === user?._id
                                            ? item?.user?.photo?.mediaId
                                            : item?.friend?.photo?.mediaId
                                        ),
                                      }}
                                      className="h-full w-full"
                                    />
                                  </View>
                                  <Text
                                    style={{ flexShrink: 1 }}
                                    numberOfLines={1}
                                    className={text({ type: 'r12', class: 'text-white' })}>
                                    {item?.friend?._id === user?._id
                                      ? item?.user?.userName
                                      : item?.friend?.userName}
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
              ) : (
                <View
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 20,
                  }}>
                  {loading ? <ActivityIndicator size="large" color="black" /> : null}
                </View>
              )}
            </ScrollView>
          ) : (
            <></>
          )}
        </>
      }
      {borrowSeedModalVisible && (
        <TreeSeedModal
          visible={borrowSeedModalVisible}
          onClose={() => setBorrowSeedModalVisible(false)}
          modalHeading="No seed!"
          modalText="You only get a seed when you meet this user physically. You can borrow a seed together till you meet each other."
          buttonText="Meet user"
          buttonText1="Borrow seed"
          onPressButton={() => navigation.navigate('MomentsStack')}
          onPressButton1={() => {
            navigation.navigate('BorrowSeed', {
              otherUser,
            });
            setBorrowSeedModalVisible(false);
          }}
        />
      )}
      {startTreeModalVisible && (
        <TreeSeedModal
          visible={startTreeModalVisible}
          onClose={() => setStartTreeModalVisible(false)}
          modalHeading="Start a Tree"
          modalText={`Are you sure you want to start a friend tree with @${otherUser?.userName}?`}
          buttonText="Cancel"
          buttonText1="Yes"
          onPressButton={() => setStartTreeModalVisible(false)}
          onPressButton1={startTree}
        />
      )}
      {depositDeletedModalVisible && (
        <AppModalSingleBtn
          btnTxt="Close"
          visible={depositDeletedModalVisible}
          setVisible={setDepositDeletedModalVisible}
          onPressBtn={handleClose}
          text={'Pending deposit deleted'}
        />
      )}
    </>
  );
};

export default Community;
