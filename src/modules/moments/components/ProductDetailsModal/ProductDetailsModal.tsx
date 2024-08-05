import React, { useCallback, useEffect, useState } from 'react';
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
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Modal from 'react-native-modal';
import { calculateDiagonal, sH, sW, width } from '../../../../utils/helpers';
//@ts-ignore
import { SliderBox } from 'react-native-image-slider-box';
import GREENBAG from '../../../../../assets/svg/GreenBag.svg'
import {
  LARGE_CUP,
  MEDIUM_CUP,
  PRODUCT_BOOKMARK,
  PRODUCT_HEART,
  PRODUCT_SHARE,
  SMALL_CUP,
  XL_CUP,
} from '../../../../../assets';
import { SPACING } from '../../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import PillBtn from '../PillBtn';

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
      style={styles.modal}>
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <View />
          </View>
          <ScrollView>
            <ProductImage />
            <ProductTitle />
            <Description />
            <SeperatorLine />
            <Measurment />
            <SeperatorLine />
            <Delivery setIsVisible={setIsVisible}/>
            <SeperatorLine />
            <DeliveryAddress setIsVisible={setIsVisible} />
            <SeperatorLine />
            <PaymentMethod setIsVisible={setIsVisible} />
            <SeperatorLine />
            <View
              style={{
                flexDirection: 'row',
                alignContent: 'center',
                alignItems: 'center',
                width: '100%',
                justifyContent: 'space-around',
                marginTop: SPACING,
              }}>
              <PillBtn style={{borderColor:'#B2B2B2'}}
              lbl="Cancel" bg="#fff" tClr="#7b7b7b" />
              <PillBtn
                lbl="Order"
                bg="#000"
                tClr="#fff"
                onPress={() => setOrderSuccessModal(true)}
              />
            </View>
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
  return (
    <View
      style={{
        width: sW,
      }}>
      <SliderBox
        images={ImageData}
        currentImageEmitter={(index: any) => console.warn(`current pos is: ${index}`)}
        sliderBoxHeight={sW}
        onCurrentImagePressed={(index: any) => console.warn(`image ${index} pressed`)}
        dotColor="#000"
        inactiveDotColor="grey"
        dotStyle={{
          width: 15,
          height: 4,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 0,
          bottom: SPACING,
        }}>
        <Icon imgSrc={PRODUCT_SHARE} text={'14'} onPress={() => {}} />
        <Icon imgSrc={PRODUCT_HEART} text={'14'} onPress={() => {}} />
        <Icon imgSrc={PRODUCT_BOOKMARK} text={'14'} onPress={() => {}} />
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
      }}>
      <Text
        style={{
          fontSize: 23,
          fontWeight: '400',
          width: '60%',
        }}>
        Stewed beef curry with spinach
      </Text>
      <Text
        style={{
          fontSize: 23,
          fontWeight: 'bold',
          color: '#30C04F',
        }}>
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
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'flex-start',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}>
        <PillSectionTitle title="Description" />
        <IncrementDecrement />
      </View>
      <Text
        style={{
          color: '#000',
          fontWeight: '300',
        }}>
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
        }}>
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
              }}>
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
      }}>
      <View className="flex-row content-center items-center">
        <PillSectionTitle title="Measurment" />
        <TouchableOpacity
          style={{ marginBottom: SPACING / 2, padding: 2 }}
          className={`bg-[#0D99FF] rounded-3xl ml-2`}
          onPress={handleSetSizeModalDetails}>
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

const Delivery = ({setIsVisible}: any) => {
  const navigation: any = useNavigation()
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignContent: 'flex-end',
        }}>
        <PillSectionTitle title="Delivery" />
        <View
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
          }}>
          <TouchableOpacity onPress={() => {
            setIsVisible(false)
            navigation.navigate('DeliveryTo')
          }
            }>
            <Text className='text-black mr-2'>To me</Text>
          </TouchableOpacity>
          <AntDesign name="right" size={20} color="black" />
        </View>
      </View>
    </View>
  );
};

const DeliveryAddress = ({ setIsVisible }: any) => {
  const navigation: any = useNavigation()

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <PillSectionTitle title="Delivery address" />
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('DeliveryAddress')
            setIsVisible(false)
          }}
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View className='mr-2'>
            <Text>123 street</Text>
            <Text>London United kingdom</Text>
          </View>
          <AntDesign name="right" size={20} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const PaymentMethod = ({ setIsVisible }: any) => {
  const navigation: any = useNavigation()

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <PillSectionTitle title="Payment method" />
        <TouchableOpacity
          onPress={() =>{
            setIsVisible(false)
            navigation.navigate('PaymentMethod')
          }}
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text className='text-black mr-2'>Add</Text>
          <AntDesign name="right" size={20} color="black" />
        </TouchableOpacity>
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
      style={styles.modal}>
      <View style={styles.modalContainer}>
        <View
          style={{
            ...styles.contentContainer,
            height: '50%',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: '#30C04F',
              marginBottom: SPACING * 2,
            }}>
            Order Successfull
          </Text>
          <Text>Yay, Oche!</Text>
          <Text>Your order has been been successfully placed</Text>

         <GREENBAG/>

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
            }}>
            <Text
              style={{
                color: '#fff',
                fontSize: 15,
              }}>
              Return to Live
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

////

const Icon = ({ imgSrc, text, onPress }: any) => {
  return (
    <TouchableOpacity
      style={{ marginTop: 10, alignContent: 'center', alignItems: 'center' }}
      onPress={onPress}>
      <Image source={imgSrc} />
      <Text
        style={{
          color: '#fff',
          marginTop: -10,
        }}>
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
      }}>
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
      }}>
      <AntDesign name="minuscircleo" size={20} color={canDecrement ? '#000' : '#a0a0a0'} />

      <Text
        style={{
          color: '#000',
          marginHorizontal: SPACING / 2,
        }}>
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
      style={styles.modal}>
      <View
        style={{
          ...styles.modalContainer,
          justifyContent: 'center',
          flex: 0.5,
        }}>
        <View
          style={{
            ...styles.contentContainer,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            justifyContent: 'space-around',
          }}>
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
