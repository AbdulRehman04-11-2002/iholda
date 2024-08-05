import { View, Image, StyleSheet, Text } from 'react-native';
import React, { useState, useEffect } from 'react';
import { text } from '../../../theme/text';
import AntDesign from 'react-native-vector-icons/AntDesign';

const GoLiveCountDown = ({ navigation, route }: any) => {
  const { foodeItem = null } = route?.params || {};
  const images = [
    {
      id: 1,
      image: require('../../../../assets/images/count-3.png'),
    },
    {
      id: 2,
      image: require('../../../../assets/images/count-2.png'),
    },
    {
      id: 3,
      image: require('../../../../assets/images/count-1.png'),
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(prevIndex => {
        if (prevIndex === images.length - 1) {
          clearInterval(timer);
          foodeItem
            ? navigation.navigate('SellLiveScreen', {
                foodeItem,
              })
            : navigation.navigate('LiveScreen');

          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View className="py-8 px-5">
        <View className="flex-row items-center justify-between">
          <View />
          <Text className={`${text({ type: 'm18' })} text-white`}>Live</Text>
          <AntDesign style={{ paddingTop: 3 }} name="sync" size={22} color="#fff" />
        </View>
        <View />
      </View>
      <View style={styles.imageContainer}>
        <Image source={images[currentIndex].image} style={styles.image} />
        <Text className="font-Regular text-[16px] text-white pt-[39px]">Preparing your Live</Text>
      </View>
    </View>
  );
};

export default GoLiveCountDown;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  image: {
    width: 200,
    height: 200,
  },
});
