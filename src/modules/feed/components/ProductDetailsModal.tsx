import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  ScrollView,
  TextInput,
  ImageBackground,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import { calculateDiagonal, sH, sW, width } from '../../../utils/helpers';
import GREENBAG from '../../../../assets/svg/GreenBag.svg';
import {
  GRAY_SHIRT_PNG,
  LARGE_CUP,
  MEDIUM_CUP,
  PRODUCT_HEART,
  PRODUCT_SHARE,
  ShoppingBagOutlibe,
  SMALL_CUP,
  XL_CUP,
} from '../../../../assets';
import { SPACING } from '../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import PillBtn from '../../moments/components/PillBtn';
import { restaurantReviewSelector } from '../../../store/restaurant/restaurantSlice';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const ImageData = [
  'https://picsum.photos/200',
  'https://picsum.photos/200',
  'https://picsum.photos/200',
  'https://picsum.photos/200',
];
export const ProductDetailsModal = ({ isVisible, setIsVisible }: Props) => {
  const [orderSuccessModal, setOrderSuccessModal] = useState(false);

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={styles.modal}
    >
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <ShoppingBagOutlibe height={20} width={20} />
          </View>
          <ScrollView>
            <ProductImage />
            <ProductTitle />
            <Description />
            <SeperatorLine />
            <Measurment />
            <SeperatorLine />
            <AboutTheSeller />
            <SeperatorLine />
            <Delivery setIsVisible={setIsVisible} />
            <SeperatorLine />
            <View
              style={{
                flexDirection: 'row',
                alignContent: 'center',
                alignItems: 'center',
                width: '100%',
                justifyContent: 'space-around',
                marginTop: SPACING,
              }}
            >
              <PillBtn lbl="Cancel" bg="#fff" tClr="#000" />
              <PillBtn
                lbl="Order"
                bg="#000"
                tClr="#fff"
                onPress={() => setOrderSuccessModal(true)}
              />
            </View>
            <SeperatorLine />
            <SecurityAndPrivacy />
            <Reviews />
            <Recomendations />
            <SeperatorLine />
          </ScrollView>
        </View>
      </View>
      <OrderSuccessfullModal isVisible={orderSuccessModal} setIsVisible={setOrderSuccessModal} />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    alignContent: 'center',
    margin: 0,
  },
  modal: {
    flex: 1,
    margin: 0,
  },
  contentContainer: {
    backgroundColor: 'white',
    paddingVertical: 20,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: SPACING,
    marginBottom: SPACING / 2,
  },
  centeredTextContainer: {
    flex: 1, // Take up all available space
    justifyContent: 'center', // Center vertically in the container
    alignItems: 'center', // Center horizontally in the container
  },
  noUsersText: {
    fontSize: 16, // Adjust size as needed
    color: '#494949', // Adjust color as needed
    textAlign: 'center', // Ensure text is centered if it wraps to a new line
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
});

const ProductImage = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / sW);
    setActiveIndex(index);
  }, []);

  return (
    <View style={{ width: sW }}>
      <FlatList
        data={ImageData}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(item, index) => `${item}-${index}`}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={{ width: sW, height: sW }} resizeMode="cover" />
        )}
      />
      {ImageData.length > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
          {ImageData.map((_, index) => (
            <View
              key={index}
              style={{
                width: 15,
                height: 4,
                borderRadius: 2,
                backgroundColor: index === activeIndex ? '#000' : 'grey',
                marginHorizontal: 3,
              }}
            />
          ))}
        </View>
      )}
      <View
        style={{
          position: 'absolute',
          right: 0,
          bottom: SPACING,
        }}
      >
        <Icon imgSrc={PRODUCT_SHARE} text={'14'} onPress={() => {}} />
        <Icon imgSrc={PRODUCT_HEART} text={'14'} onPress={() => {}} />
      </View>
    </View>
  );
};

const ProductTitle = () => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignContent: 'flex-start',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        width: '100%',
        flexWrap: 'wrap',
        paddingHorizontal: SPACING / 2,
        marginVertical: SPACING,
      }}
    >
      <Text
        style={{
          fontSize: 23,
          fontWeight: '200',
          width: '60%',
        }}
      >
        Stewed beef curry with spinach
      </Text>
      <Text
        style={{
          fontSize: 23,
          fontWeight: 'bold',
          color: '#30C04F',
        }}
      >
        1300NGN
      </Text>
    </View>
  );
};

const Description = () => {
  return (
    <View
      style={{
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'flex-start',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <PillSectionTitle title="Description" />
        <IncrementDecrement />
      </View>
      <Text
        style={{
          color: '#000',
          fontWeight: '300',
        }}
      >
        Culinary spice of dried fruit from SriLanka. It is obtained from the inner bark of several
        tree species
      </Text>
    </View>
  );
};

const Measurment = () => {
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(1);
  const [diagonal, setDiagonal] = useState(0);
  const [sizeModalDetails, setSizeModalDetails] = useState({
    isVisible: false,
    heading: '',
    imageSrc: '',
    refText: '',
    subRef: '',
  });

  const measurmentsType = {
    SIZE: 'size',
  };
  const sizes = [
    {
      display: 'S',
      availabe: true,
    },
    {
      display: 'XS',
      availabe: true,
    },
    {
      display: 'M',
      availabe: true,
    },
    {
      display: 'L',
      availabe: true,
    },
    {
      display: 'XL',
      availabe: true,
    },
    {
      display: 'XXL',
      availabe: false,
    },
    {
      display: 'XXXL',
      availabe: false,
    },
  ];

  const handleSelectSize = (i: number) => {
    setSelectedSizeIndex(i);
  };

  const MeasurmentSection = ({ type }: any) => {
    switch (type) {
      case 'size':
        return <Size />;
      default:
        return <></>;
    }
  };

  const handleSetSizeModalDetails = () => {
    const obj: any = {
      isVisible: true,
    };
    switch (selectedSizeIndex) {
      case 0:
        obj.heading = 'Small cup Size guide';
        obj.imageSrc = SMALL_CUP;
        obj.refText = 'Small tin tomato paste';
        obj.subRef = 'container';

      case 1:
        obj.heading = 'Medium cup Size guide';
        obj.imageSrc = MEDIUM_CUP;
        obj.refText = 'Regular peak milk';
        obj.subRef = 'tin (6 x9cm)';

      case 2:
        obj.heading = 'Large cup Size guide';
        obj.imageSrc = LARGE_CUP;
        obj.refText = 'Standard #303 beans';
        obj.subRef = 'tin (8 x 11cm)';

      case 3:
        obj.heading = 'Extra Large cup Size guide';
        obj.imageSrc = XL_CUP;
        obj.refText = 'Sweetened condensed';
        obj.subRef = 'milk tin (6 x9cm)';

      default:
    }

    setSizeModalDetails(obj);
  };

  const Size = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'flex-end',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
        }}
      >
        {sizes.map((el: any, i: any) => {
          const text = React.useMemo(() => el?.display, []);
          return (
            <TouchableOpacity
              key={text}
              disabled={!el.availabe}
              onPress={() => handleSelectSize(i)}
              style={{
                borderWidth: 1,
                borderRadius: 8,
                padding: SPACING / 3,
                marginRight: SPACING / 3,
                minWidth: SPACING * 2,
                alignContent: 'center',
                alignItems: 'center',
                backgroundColor: selectedSizeIndex === i ? '#30C04F' : 'transparent',
              }}
              onLayout={event => {
                const { width, height } = event.nativeEvent.layout;
                if (diagonal != 0) return; //prevents rerendering onLayout
                setDiagonal(calculateDiagonal(width, height));
                // setButtonDimensions({ width, height });
              }}
            >
              <Text>{text}</Text>
              {!el.availabe && (
                <View
                  style={{
                    position: 'absolute',
                    width: diagonal - 8, // Ensure the line spans across the whole button
                    height: 1, // Adjust thickness as needed
                    backgroundColor: '#000', // Change the color as needed
                    top: '80%', // Position vertically centered
                    // // left: '-50%', // Start from the left edge
                    transform: [{ rotate: '45deg' }], // Rotate to make it diagonal
                  }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const toggleMeasurmentModal = (state: boolean) => {
    setSizeModalDetails({
      ...sizeModalDetails,
      isVisible: state,
    });
  };

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View className="flex-row content-center items-center">
        <PillSectionTitle title="measurment" />
        <TouchableOpacity
          style={{ marginBottom: SPACING / 2, padding: 2 }}
          className={`bg-[#0D99FF] rounded-3xl ml-2`}
          onPress={handleSetSizeModalDetails}
        >
          <AntDesign name="exclamation" size={15} color="#fff" />
        </TouchableOpacity>
      </View>
      <MeasurmentSection type={measurmentsType.SIZE} />
      <MeasurmentDetailModal
        isVisible={sizeModalDetails?.isVisible}
        setIsVisible={toggleMeasurmentModal}
        heading={sizeModalDetails?.heading}
        imageSrc={sizeModalDetails?.imageSrc}
        refText={sizeModalDetails?.refText}
        subRef={sizeModalDetails?.subRef}
      />
    </View>
  );
};

const AboutTheSeller = () => {
  const { navigate }: any = useNavigation();
  const { selectedPost, selectedRestaurant } = useSelector(restaurantReviewSelector); // will work with selected post
  const handleViewMore = () => {
    if (selectedPost && Object.keys(selectedPost).length > 0) {
      navigate('RestaurentDetail', { item: selectedRestaurant, index: 2 });
    }
  };
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <PillSectionTitle title="About the seller" />
      <View className="flex-row items-start content-center justify-between">
        <View className="flex-row items-center content-center">
          <View className="w-[64px] h-[64px] bg-[#e4e4e4] rounded-full justify-center items-center">
            <Image source={GRAY_SHIRT_PNG} />
          </View>
          <View className="ml-2">
            <Text className="text-black font-bold ">Cartpo seller name here</Text>
            <View className="flex-row items-center content-center">
              <Text className="text-black font-bold ">4.0</Text>
              <AntDesign name="star" color={'#ffc859'} size={15} />
              <Text>(6)</Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center content-center">
          <TouchableOpacity onPress={handleViewMore}>
            <Text className="text-black mr-2">View more</Text>
          </TouchableOpacity>
          <AntDesign name="right" size={20} color="black" />
        </View>
      </View>
    </View>
  );
};

const Delivery = ({ setIsVisible }: any) => {
  const navigation: any = useNavigation();
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <PillSectionTitle title="delivery" />
      <View className="flex-row items-start content-center justify-between">
        <View>
          <Text className="text-black text-12 w-[80%]">This seller delivers to Nigeria Only</Text>
          <Text className="text-black text-12 w-[80%]">
            Exact delivery time will be communicated after order is made
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            onPress={() => {
              //   setIsVisible(false);
              //   navigation.navigate('DeliveryTo');
            }}
          >
            {/* <Text className="text-black mr-2">To me</Text> */}
          </TouchableOpacity>
          <AntDesign name="right" size={20} color="black" />
        </View>
      </View>
    </View>
  );
};

const SecurityAndPrivacy = () => {
  const navigation: any = useNavigation();
  const Typo = ({ txt }: any) => {
    return (
      <View className="flex-row items-center content-center w-[100%]">
        <Text className="mr-2 text-10 mb-2">{txt}</Text>
        <AntDesign name="checkcircleo" size={15} color="#30C04F" />
      </View>
    );
  };
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <PillSectionTitle title="Security and Privacy" />
      <View className="flex-row items-center content-center justify-between">
        <View className="w-[50%]">
          <Typo txt={'On time Delivery'} />
          <Typo txt={'Save and secure payment'} />
          <Typo txt={'Free return if item damaged'} />
        </View>
        <View className="w-[50%]">
          <Typo txt={'Buyer protection'} />
          <Typo txt={'Verified sellers only'} />
          <Typo txt={'100% Transparent reviews and ratings'} />
        </View>
      </View>
    </View>
  );
};

const OrderSuccessfullModal = ({ isVisible, setIsVisible }: any) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={styles.modal}
    >
      <View style={styles.modalContainer}>
        <View
          style={{
            ...styles.contentContainer,
            height: '80%',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: '#30C04F',
              marginBottom: SPACING * 2,
            }}
          >
            Order Successfull
          </Text>
          <Text>Yay, Oche!</Text>
          <Text>Your order has been been successfully placed</Text>
          <GREENBAG />
          <TouchableOpacity
            onPress={() => setIsVisible(false)}
            style={{
              marginTop: SPACING,
              backgroundColor: '#000',
              width: sW / 1.5,
              alignContent: 'center',
              alignItems: 'center',
              borderRadius: 50,
              paddingVertical: SPACING / 2,
              borderWidth: 1,
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontSize: 15,
              }}
            >
              Return to Live
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const Reviews = () => {
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View className="flex-row items-start content-center justify-between">
        <PillSectionTitle title="Reviews" />
        <View className="flex-row items-center content-center">
          <Text className="text-black font-bold ">4.0</Text>
          <AntDesign name="star" color={'#ffc859'} size={15} />
          <Text>(6)</Text>
        </View>
      </View>
    </View>
  );
};

const Recomendations = () => {
  const BUTTONS = useMemo(() => ['Recomended', 'More from this seller'], []);
  const [BtnSelected, setBtnSelected] = useState(BUTTONS[0]);

  const Btn = ({ txt }: any) => {
    const isSelected = BtnSelected === txt;
    return (
      <TouchableOpacity
        onPress={() => setBtnSelected(txt)}
        className="w-[50%] items-center justify-center"
        style={{
          borderBottomWidth: 1,
          borderBottomColor: isSelected ? '#000' : '#767676',
        }}
      >
        <Text className={`${isSelected ? 'text-black' : 'text-[#767676]'}`}>{txt}</Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: any) => {
    const isEven = item % 2 === 0;
    const cW = sW / 2 - SPACING; //component width

    if (isEven) {
      //return image post
      return (
        <View
          style={{
            width: cW,
            height: cW * 1.5,
            borderWidth: 1,
            alignContent: 'center',
            alignItems: 'center',
            borderColor: 'rgba(0,0,0,0.2)',
            borderTopRightRadius: 8,
            borderTopLeftRadius: 8,
          }}
        >
          <View
            style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
            className="absolute z-10 flex-row items-center content-center right-2 top-2 rounded-3xl px-1.5"
          >
            <Text className="text-black font-bold ">4.0</Text>
            <AntDesign name="star" color={'#ffc859'} size={15} />
          </View>
          <Image
            style={{ height: cW, width: cW, borderTopRightRadius: 8, borderTopLeftRadius: 8 }}
            resizeMode="cover"
            source={{ uri: 'https://picsum.photos/200' }}
          />
          <View className="w-[100%] p-2 justify-evenly">
            <Text className="text-black text-14">Nivea Body milk shea smooth</Text>
            <View className="flex-row items-center content-center justify-between">
              <Text className="text-black text-16 font-semibold">45000</Text>
              <AntDesign name="pluscircle" size={30} color="#000" />
            </View>
          </View>
        </View>
      );
    }
    return (
      //return video thumbnail
      <ImageBackground
        style={{
          width: cW,
          height: cW * 1.5,
          borderWidth: 1,
          alignContent: 'center',
          alignItems: 'center',
          borderColor: 'rgba(0,0,0,0.2)',
          borderRadius: 8,
          justifyContent: 'center',
        }}
        imageStyle={{
          borderRadius: 8,
        }}
        resizeMode="cover"
        source={{ uri: 'https://picsum.photos/200' }}
      >
        <View
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
          className="absolute z-10 flex-row items-center content-center right-2 top-2 rounded-3xl px-1.5"
        >
          <Text className="text-black font-bold ">4.0</Text>
          <AntDesign name="star" color={'#ffc859'} size={15} />
        </View>

        <Ionicons name="play" color={'#DBF0FF'} size={40} />

        <View className="flex-row items-center content-center bottom-4 left-2 absolute">
          <Image
            style={{
              height: 30,
              width: 30,
              borderRadius: 100,
              borderWidth: 3,
              borderColor: '#fff',
            }}
            resizeMode="cover"
            source={{ uri: 'https://picsum.photos/200' }}
          />

          <View>
            <Text className="text-white text-12">@username here</Text>
            <Text className="text-white text-16 font-semibold">1500NGN</Text>
          </View>
        </View>
      </ImageBackground>
    );
  };
  return (
    <View
      className="w-[100%]"
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View className="flex-row items-center content-center">
        {BUTTONS.map((el: any) => {
          return <Btn txt={el} />;
        })}
      </View>
      <Text />
      <FlatList
        columnWrapperStyle={{
          gap: SPACING,
        }}
        contentContainerStyle={{
          gap: SPACING,
        }}
        data={[1, 2, 3, 4]}
        renderItem={renderItem}
        numColumns={2}
      />
    </View>
  );
};

////

const Icon = ({ imgSrc, text, onPress }: any) => {
  return (
    <TouchableOpacity
      style={{ marginTop: 10, alignContent: 'center', alignItems: 'center' }}
      onPress={onPress}
    >
      <Image source={imgSrc} />
      <Text
        style={{
          color: '#fff',
          marginTop: -10,
        }}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const PillSectionTitle = ({ title }: any) => {
  return (
    <Text
      style={{
        color: '#000',
        backgroundColor: '#F6F6F6',
        paddingVertical: SPACING / 4,
        paddingHorizontal: SPACING / 2,
        borderRadius: 50,
        alignSelf: 'flex-start',
        marginBottom: SPACING / 2,
      }}
    >
      {title}
    </Text>
  );
};

const IncrementDecrement = ({ onIncrement, onDecrement, count = 1 }: any) => {
  const canDecrement = count > 1;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <AntDesign name="minuscircleo" size={20} color={canDecrement ? '#000' : '#a0a0a0'} />

      <Text
        style={{
          color: '#000',
          marginHorizontal: SPACING / 2,
        }}
      >
        {count}
      </Text>
      <AntDesign name="pluscircleo" size={20} color="black" />
    </View>
  );
};

const SeperatorLine = () => {
  return (
    <View
      style={{
        marginTop: SPACING,
        height: 1,
        width: sW,
        backgroundColor: '#e6e6e6',
      }}
    />
  );
};

const MeasurmentDetailModal = ({
  isVisible,
  setIsVisible,
  heading,
  imageSrc,
  refText,
  subRef,
}: any) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={styles.modal}
    >
      <View
        style={{
          ...styles.modalContainer,
          justifyContent: 'center',
          flex: 0.5,
        }}
      >
        <View
          style={{
            ...styles.contentContainer,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            justifyContent: 'space-around',
          }}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="text-[#808080]">{heading}</Text>
            <View />
          </View>

          <Image
            source={imageSrc}
            style={{
              height: '50%',
              width: '80%',
              alignSelf: 'center',
            }}
            resizeMode="contain"
          />
          <View>
            <Text className="text-[#808080] self-center">
              <Text className="text-[#FF0000]">Ref: </Text>
              {refText}
            </Text>
            <Text className="text-[#808080] self-center">{subRef}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};
