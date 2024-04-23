import { View, Text, Image, Pressable } from 'react-native';
import React from 'react';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import { text } from '../../../theme/text';
import TreeSeedModal from '../components/friendTree/TreeSeedModal';

const PlantFriendTree = ({ navigation }: any) => {
  const [isModal, setIsModal] = React.useState(false);

  const handleModal = () => {
    setIsModal(!isModal);
  };
  return (
    <View className="flex-1 bg-white">
      <FreindTreeHeader label="Plant a Friend Tree" />
      <View className="flex-1">
        <View className="mt-5 px-8 items-center">
          <Text className={`${text({ type: 'r12' })} text-center`}>
            @username wants to start a friend tree with you from a distance.
          </Text>
          <View className="flex-row justify-center mt-12">
            <View className="w-32 h-32 rounded-full border-[3px] border-green-700 relative -right-3 items-center justify-center overflow-hidden bg-white">
              <Image
                source={require('../../../../assets/images/girl-image.png')}
                className="h-full w-full"
              />
            </View>
            <View className="w-32 h-32 rounded-full border-[3px] border-green-700 relative -left-3 items-center justify-center overflow-hidden bg-white">
              <Image
                source={require('../../../../assets/images/girl-imag-1.png')}
                className="h-full w-full"
              />
            </View>
          </View>
          <View className="flex-row justify-center mt-5">
            <Image
              source={require('../../../../assets/images/seed-icon.png')}
              className="w-[68px] h-[68px]"
            />
          </View>
        </View>
        <View className="mt-2">
          <View className="w-full h-2 bg-[#537c2b]" />
          <View className="w-full h-52 bg-[#3c1f1b]" />
        </View>
        <View className="justify-end flex-1 mb-10">
          <View className="items-center px-8 gap-4">
            <Pressable
              onPress={handleModal}
              className="bg-[#8aba1e] py-3 px-8 rounded-2xl border-[#6d6d42] border-[3px]">
              <Text className={`${text({ type: 'b16' })} text-white font-black`}>
                ACCEPT & PLANT
              </Text>
            </Pressable>
            <Text className={`${text({ type: 'r10' })} text-center text-[#9d9d9d]`}>
              Because you both haven’t met physically,{' '}
              <Text className="font-black text-[#7b7b7b]">50cp</Text> will be deducted from both
              your accounts and will be refunded when you meet each other.
            </Text>
          </View>
        </View>
      </View>

      <TreeSeedModal
        visible={isModal}
        onClose={() => setIsModal(false)}
        modalHeading="Congratulations!!"
        modalText="Your friend tree has now been planted and it will be fun to watch it grow as your friendship with User1 grows. It should start producing soon. Click on learn more to see how to grow your tree."
        buttonText="Close"
        buttonText1="Learn More"
        onPressButton={() => setIsModal(false)}
        onPressButton1={() => {
          navigation.navigate('HealthFriendTree');
          setIsModal(false);
        }}
      />
    </View>
  );
};

export default PlantFriendTree;
