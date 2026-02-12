import { View, Image, StyleSheet, Text } from 'react-native';
import React, { useState, useEffect } from 'react';
import { text } from '../../../theme/text';
import AntDesign from 'react-native-vector-icons/AntDesign';

const GoLiveCountDown = ({ navigation, route }: any) => {
  // Extract menuID from route.params with fallback 
  const { sellLive = false, menuID = null } = route.params || {};
  
  // Log the received menuID for debugging
  console.log('GoLiveCountDown received menuID:', menuID);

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
    console.log('menuID in countdown useEffect:', menuID);
    
    const timer = setInterval(() => {
      setCurrentIndex(prevIndex => {
        if (prevIndex === images.length - 1) {
          clearInterval(timer);
          
          // Pass mode and menuID when navigating forward
          if (sellLive) {
            navigation.navigate('UnifiedLiveScreen', {
              mode: 'sell',
              menuID: menuID,
              source: 'countdown',
            });
          } else {
            navigation.navigate('UnifiedLiveScreen', {
              mode: 'casual',
              mainHost: true,
              source: 'countdown',
            });
          }
          
          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [menuID, navigation, sellLive, images.length]);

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
