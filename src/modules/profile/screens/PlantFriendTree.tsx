import { View, Text, Image, Pressable } from 'react-native';
import React, { useEffect, useState } from 'react';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import { text } from '../../../theme/text';
import TreeSeedModal from '../components/friendTree/TreeSeedModal';
import { useRoute } from '@react-navigation/native';
import Api from '../../../services/Api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Toast from 'react-native-toast-message';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { selectUser } from '../../../store/userDataSlice';
import AcceptAndPlant from '../../../../assets/svg/AcceptAndPlant.svg';
import Screen from '../../../components/Screen';


const PlantFriendTree = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { notification, treeId }: any = params || {};
  const { user } = useSelector(userSelector);
  const userData = useSelector(selectUser);
  const [isModal, setIsModal] = React.useState(false);
  const [screenLogic, setScreenLogic] = useState({
    loading: false,
    alreadyMet: false,
  });

  //consts
  const USER_ID = user?._id;
  const OTHER_USER_ID = notification?.sender?._id;
  const LOADING = screenLogic?.loading;
  const ALREADY_MET = screenLogic?.alreadyMet;
  const OTHER_USER_NAME = notification?.sender?.firstName;

  useEffect(() => {
    getUserMet();
  }, []);

  const getUserMet = async () => {
    try {
      const response: any = await Api.getAlreadyMetLast7Days(USER_ID, OTHER_USER_ID);
      console.log('🚀 ~ getLast7daysMet ~ reponse:', response);
      if (response?.data?.met === true) {
        setScreenLogic({
          loading: true,
          alreadyMet: true,
        });
      } else {
        setScreenLogic(prevState => ({
          ...prevState, // spread the previous state
          loading: true, // update the loading property
        }));
      }
    } catch (error) {
      console.log('🚀 ~ getUserMet ~ error:', error);
      setScreenLogic(prevState => ({
        ...prevState, // spread the previous state
        loading: true, // update the loading property
      }));
    }
  };

  const handleModal = async () => {
    try {
      //call api fist
      const reqBody = {
        friend: OTHER_USER_ID,
        tree: treeId,
      };
      let response;
      if (ALREADY_MET) {
        response = await Api.PlantSeedForMet(reqBody);
      } else {
        response = await Api.PlantSeedForNoMet(reqBody);
      }
      console.log('🚀 ~ handleModal ~ response:', response);
      setIsModal(!isModal);
    } catch (error:any) {
      console.log('🚀 ~ handleModal ~ error:', error);
      let errorMessage = 'Something went wrong, try again.';
      const errorObject = JSON.parse(error?.message || '');
      errorMessage = errorObject?.message || errorMessage;
      Toast.show({
        type: 'error',
        text1: errorMessage
      });
    }
  };

  const handleOncloseModal =() =>{
    navigation.navigate("ActivityStack")
    setIsModal(false)
  }

  return (
    <Screen>
      <FreindTreeHeader label={ALREADY_MET? "Start a friend tree":"Plant a friend tree"} />
      <View className="flex-1">
        <View className="mt-1 px-8 items-center">
          <Text className={`${text({ type: 'r12' })} text-center`}>
            {ALREADY_MET
              ? `${OTHER_USER_NAME} wants to start a friend tree with you.You both received a seed when you met each other and now is a chance to start friend tree.`
              : `${OTHER_USER_NAME} wants to start a friend tree with you from a distance.`}
          </Text>
          <View className="flex-row justify-center mt-8">
            <View className="w-32 h-32 rounded-full border-[3px] border-green-700 relative -right-3 items-center justify-center overflow-hidden bg-white">
              <Image
                source={{ uri: getImageLink(notification?.sender?.photo?.mediaId) }}
                className="h-full w-full"
              />
            </View>
            <View className="w-32 h-32 rounded-full border-[3px] border-green-700 relative -left-3 items-center justify-center overflow-hidden bg-white">
              <Image
                source={{ uri: getImageLink(userData?.photo?.mediaId) }}
                className="h-full w-full"
              />
            </View>
          </View>
          <View className="flex-row justify-center mt-5">
            <Image
              source={require('../../../../assets/images/Seed.png')}
              className="w-[68px] h-[68px]"
            />
          </View>
        </View>
        <View className="mt-2">
          <View className="w-full h-2 bg-[#537c2b]" />
          <View className="w-full h-40 mb-3 bg-[#3c1f1b]" />
        </View>
       
        <View className="justify-end flex-1 mt-5 mb-3 ">
          <View className="items-center px-8 gap-4">
            <Pressable
              onPress={handleModal}>
              <AcceptAndPlant/>
            </Pressable>
           { ALREADY_MET?
            <Text className={`${text({ type: 'r10' })} text-center text-[#9d9d9d]`}>
            The seed you receive when you meet someone new is damaged within 7 days if not planted on time.
          </Text>:
           <Text className={`${text({ type: 'r10' })} text-center text-[#9d9d9d]`}>
              Because you both haven’t met physically,{' '}
              <Text className="font-black text-[#7b7b7b]">50cp</Text> will be deducted from both
              your accounts and will be refunded when you meet each other.
            </Text>}
          </View>
        </View>
      </View>

      <TreeSeedModal
        visible={isModal}
        onClose={() => setIsModal(false)}
        modalHeading="Congratulations!!"
        modalText={`Your friend tree has now been planted and it will be fun to watch it grow as your friendship with ${OTHER_USER_NAME} grows. It should start producing soon. Click on learn more to see how to grow your tree.`}
        buttonText="Close"
        buttonText1="Learn More"
        onPressButton={()=>handleOncloseModal()}
        onPressButton1={() => {
          navigation.navigate('HealthFriendTree', { notification, treeId });
          setIsModal(false);
        }}
      />
    </Screen>
  );
};

export default PlantFriendTree;
