import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Image, ScrollView, FlatList, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Modal from 'react-native-modal';
import GREENBAG from '../../../../../assets/svg/GreenBag.svg';
import {
  LARGE_CUP,
  MEDIUM_CUP,
  PRODUCT_BOOKMARK,
  PRODUCT_HEART,
  PRODUCT_SHARE,
  SMALL_CUP,
  XL_CUP,
} from '../../../../../assets';
import { channelName, SPACING } from '../../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import PillBtn from '../PillBtn';
import { calculateDiagonal, sH, sW, width } from '../../../../utils/helpers';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import socketService from '../../../../services/client/Socket';
import { userSelector } from '../../../../store/auth/userSelectors';
import { useProductDetailQuery } from '../../../../services/products/products.query';
import {
  useAddToWishListMutation,
  useRemoveFromWishListMutation,
} from '../../../../services/products/products.mutation';
import { SOCKET_EVENTS, socketEvent } from '../../../../services/socket/events';

interface Variant {
  _id: string;
  color: string;
  size: string;
  price: number;
  stock: number;
}

export const ProductDetailsModal = ({ route }) => {
  const { productId } = route?.params;
  const user = useSelector(userSelector);
  console.log(productId, 'prId');
  const [orderSuccessModal, setOrderSuccessModal] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isWishlist, setIsWishlist] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [localSelectedUser, setLocalSelectedUser] = useState();
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [chanelName, setchannelName] = useState(null);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const addToWishlistMutation = useAddToWishListMutation();
  const removeFromWishlistMutation = useRemoveFromWishListMutation();
  useEffect(() => {
    if (route?.params?.localSelectedUser) {
      console.log(localSelectedUser, 'loccc');
      setLocalSelectedUser(route?.params?.localSelectedUser);
    }
  }, [route.params?.localSelectedUser]);

  useEffect(() => {
    if (route?.params?.channelName) {
      console.log(route?.params?.channelName, 'gotChannel');
      setchannelName(route?.params?.channelName);
    }
  }, [route?.params?.channelName]);
  useEffect(() => {
    // Handle incoming delivery address data
    if (route?.params?.deliveryAddress) {
      setDeliveryAddress(route.params.deliveryAddress);
    }
  }, [route.params?.deliveryAddress]);

  useEffect(() => {
    if (route?.params?.selectedMethod) {
      setPaymentMethod(route?.params?.selectedMethod);
    }
  }, [route?.params?.selectedMethod]);

  // Fetch product details using React Query
  const {
    data: productData,
    isLoading,
    refetch,
  } = useProductDetailQuery({
    productId,
    enabled: !!productId,
    gcTime: 0,
  });

  // Default to first variant when product loads (React Query v5 has no `onSuccess` on queries)
  useEffect(() => {
    if (selectedVariant) return;
    const firstVariant = productData?.variants?.[0];
    if (firstVariant) setSelectedVariant(firstVariant);
  }, [productData?.variants, selectedVariant]);

  const isOutOfStock = selectedVariant ? (selectedVariant.stock ?? 0) === 0 : false;

  // Sync quantity when selected variant or stock changes (same as ProductDetailScreen)
  useEffect(() => {
    if (!selectedVariant) return;
    const stock = selectedVariant.stock ?? 0;
    if (stock === 0) {
      setQuantity(0);
    } else {
      setQuantity(prev => (prev > stock ? stock : prev === 0 ? 1 : prev));
    }
  }, [selectedVariant?._id, selectedVariant?.stock]);

  // Sync isWishlist from product data when selectedVariant changes
  useEffect(() => {
    if (productData?.wishlist && selectedVariant) {
      const isInWishlist = productData.wishlist.some(
        (item: { product: string }) => item.product === selectedVariant._id
      );
      setIsWishlist(isInWishlist);
    }
  }, [productData?.wishlist, selectedVariant?._id]);

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select size before adding to cart',
      });
      return;
    }
    if (isOutOfStock) {
      toast.error('Out of stock', {
        description: 'This variant is currently unavailable. Please choose another.',
      });
      return;
    }

    dispatch(
      addToCart({
        product: productData?.product,
        variant: selectedVariant,
        quantity: quantity,
      })
    );

    toast.success('Item added to cart', {
      description: 'You can view it in your cart',
    });

    // If variant was in wishlist, remove it after adding to cart (same as ProductDetailScreen)
    if (productData?.wishlist && selectedVariant) {
      const wishlistItem = productData.wishlist.find(
        (item: { product: string }) => item.product === selectedVariant._id
      );
      if (wishlistItem?._id) {
        try {
          const response = await removeFromWishlistMutation.mutateAsync(wishlistItem._id);
          if (response.status) {
            setIsWishlist(false);
            refetch();
          }
        } catch (error) {
          console.error('Failed to remove wishlist item after add to cart:', error);
        }
      }
    }
  };

  const handleOrderSuccess = useCallback((data: any) => {
    console.log(data, 'orderrrr');
    setOrderSuccessModal(true);
  }, []);

  useEffect(() => {
    if (!chanelName) return undefined;
    return socketService.on(socketEvent.placeOrderForChannel(chanelName), handleOrderSuccess);
  }, [chanelName, handleOrderSuccess]);

  const handleWishlist = async () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select size before adding to wishlist',
      });
      return;
    }
    try {
      const wishlistItem = productData?.wishlist?.find(
        (item: { product: string }) => item.product === selectedVariant._id
      );
      const isInWishlist = !!wishlistItem;
      if (isInWishlist && wishlistItem) {
        const response = await removeFromWishlistMutation.mutateAsync(wishlistItem._id);
        if (response.status) {
          setIsWishlist(false);
          toast.success('Product removed from wishlist');
        } else {
          toast.error(
            typeof response?.message === 'string' && response.message?.trim?.()
              ? response.message
              : 'Failed to remove from wishlist'
          );
        }
      } else {
        const response = await addToWishlistMutation.mutateAsync(selectedVariant._id);
        if (response.status) {
          setIsWishlist(true);
          toast.success('Product added to wishlist');
        } else {
          toast.error(
            typeof response?.message === 'string' && response.message?.trim?.()
              ? response.message
              : 'Failed to add to wishlist'
          );
        }
      }
      refetch();
    } catch (error) {
      console.error('Wishlist error:', error);
      toast.error('Something went wrong');
    }
  };

  const handleOrder = () => {
    if (!selectedVariant) {
      toast.error('Please select a variant, You need to select size before ordering');
      return;
    }
    if (isOutOfStock) {
      toast.error('Out of stock', {
        description: 'This variant is currently unavailable. Please choose another.',
      });
      return;
    }
    if (!localSelectedUser) {
      toast.error('Please Select who to deliver');
      return;
    }
    if (!deliveryAddress) {
      toast.error('Delivery Address Required, Please add a delivery address before ordering');
      return;
    }

    if (!paymentMethod) {
      toast.error('Please Select Payment Method');
      return;
    }
    console.log(chanelName, 'cnl');
    console.log(selectedVariant, 'varData');
    console.log(productData, 'prodData');
    const data = {
      channel: chanelName,
      menuId: selectedVariant?._id,
      liveSeller: true,
      shopId: productData?.product?.shop,
      quantity,
      paymentMethod,
      deliveryAddress,
      deliveredTo: localSelectedUser?._id,
      totalAmount: selectedVariant?.price * quantity,
    };

    console.log(data, 'createOrder');
    socketService.emit(SOCKET_EVENTS.PLACE_ORDER, data);
    return;
    // Close this modal and show order success
    // setOrderSuccessModal(true);
  };

  const handleIncrementQuantity = () => {
    if (isOutOfStock) return;
    const maxQty = selectedVariant?.stock ?? 0;
    if (quantity < maxQty) setQuantity(prev => prev + 1);
  };

  const handleDecrementQuantity = () => {
    if (isOutOfStock) return;
    if (quantity > 1) setQuantity(prev => prev - 1);
  };

  // Generate images array for slider from product data
  const productImages = productData?.product?.images || [];
  // If no images are available, use placeholder
  const images =
    productImages.length > 0
      ? productImages.map((img: string) => img)
      : ['https://picsum.photos/200', 'https://picsum.photos/200'];

  return (
    <View style={styles.modal}>
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <View />
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text>Loading product details...</Text>
            </View>
          ) : (
            <ScrollView>
              <ProductImage
                images={images}
                onWishlistPress={handleWishlist}
                isWishlist={isWishlist}
              />
              <ProductTitle
                name={productData?.product?.name || 'Product Name'}
                price={selectedVariant?.price || 0}
              />
              <Description
                description={productData?.product?.description || 'No description available'}
                quantity={quantity}
                onIncrement={handleIncrementQuantity}
                onDecrement={handleDecrementQuantity}
                isOutOfStock={isOutOfStock}
              />
              <SeperatorLine />
              <Measurment
                variants={productData?.variants || []}
                selectedVariant={selectedVariant}
                onSelectVariant={variant => {
                  setSelectedVariant(variant);
                  // Reset quantity when changing variants
                  setQuantity(1);
                }}
              />
              <SeperatorLine />
              <Delivery localSelectedUser={localSelectedUser} productId={productId} />
              <SeperatorLine />
              <DeliveryAddress deliveryAddress={deliveryAddress} productId={productId} />
              <SeperatorLine />
              <PaymentMethod paymentMethod={paymentMethod} productId={productId} />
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
                <PillBtn
                  style={{ borderColor: '#B2B2B2' }}
                  lbl="Cancel"
                  bg="#fff"
                  tClr="#7b7b7b"
                  onPress={() => navigation.goBack()}
                />
                <PillBtn lbl="Order" bg="#000" tClr="#fff" onPress={handleOrder} />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
      <OrderSuccessfullModal
        isVisible={orderSuccessModal}
        setIsVisible={setOrderSuccessModal}
        navigation={navigation}
        user={user}
      />
    </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING * 2,
  },
  centeredTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUsersText: {
    fontSize: 16,
    color: '#494949',
    textAlign: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
});

const ProductImage = ({
  images,
  onWishlistPress,
  isWishlist,
}: {
  images: string[];
  onWishlistPress?: () => void;
  isWishlist?: boolean;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / sW);
    setActiveIndex(index);
  }, []);

  return (
    <View style={{ width: sW }}>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(item, index) => `${item}-${index}`}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={{ width: sW, height: sW }}
            resizeMode="cover"
          />
        )}
      />
      {/* Pagination dots */}
      {images.length > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
          {images.map((_, index) => (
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
        <Icon imgSrc={PRODUCT_HEART} text={'14'} onPress={onWishlistPress ?? (() => {})} />
        <Icon imgSrc={PRODUCT_BOOKMARK} text={'14'} onPress={() => {}} />
      </View>
    </View>
  );
};

const ProductTitle = ({ name, price }: { name: string; price: number }) => {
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
          fontWeight: '400',
          width: '60%',
        }}
      >
        {name}
      </Text>
      <Text
        style={{
          fontSize: 23,
          fontWeight: 'bold',
          color: '#30C04F',
        }}
      >
        {price}NGN
      </Text>
    </View>
  );
};

const Description = ({
  description,
  quantity,
  onIncrement,
  onDecrement,
  isOutOfStock,
}: {
  description: string;
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  isOutOfStock?: boolean;
}) => {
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
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IncrementDecrement
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            count={quantity}
            disabled={isOutOfStock}
          />
          {isOutOfStock && (
            <Text
              style={{ marginLeft: SPACING / 2, fontSize: 12, color: '#ef4444', fontWeight: '500' }}
            >
              Out of stock
            </Text>
          )}
        </View>
      </View>
      <Text
        style={{
          color: '#000',
          fontWeight: '300',
        }}
      >
        {description}
      </Text>
    </View>
  );
};

const Measurment = ({
  variants,
  selectedVariant,
  onSelectVariant,
}: {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}) => {
  const [diagonal, setDiagonal] = useState(0);
  const [sizeModalDetails, setSizeModalDetails] = useState({
    isVisible: false,
    heading: '',
    imageSrc: '',
    refText: '',
    subRef: '',
  });

  // Group variants by size to handle different colors with same size
  const uniqueSizes = Array.from(new Set(variants.map(variant => variant.size)));

  // For each unique size, find if any variant of that size has stock > 0
  const sizeItems = uniqueSizes.map(size => {
    const variantsWithSize = variants.filter(v => v.size === size);
    const hasStock = variantsWithSize.some(v => v.stock > 0);
    const firstLetter = size.charAt(0).toUpperCase();

    return {
      size: size, // Full size name (e.g., "medium")
      display: firstLetter, // First letter for display (e.g., "M")
      available: hasStock, // Available if any variant of this size has stock > 0
    };
  });

  const handleSetSizeModalDetails = () => {
    if (!selectedVariant) return;

    const obj: any = {
      isVisible: true,
      heading: 'Size guide',
      imageSrc: MEDIUM_CUP, // Default
      refText: 'Size reference',
      subRef: 'measurement',
    };

    // Set the appropriate image and text based on selected size
    switch (selectedVariant.size) {
      case 'small':
        obj.heading = 'Small cup Size guide';
        obj.imageSrc = SMALL_CUP;
        obj.refText = 'Small tin tomato paste';
        obj.subRef = 'container';
        break;
      case 'medium':
        obj.heading = 'Medium cup Size guide';
        obj.imageSrc = MEDIUM_CUP;
        obj.refText = 'Regular peak milk';
        obj.subRef = 'tin (6 x9cm)';
        break;
      case 'large':
        obj.heading = 'Large cup Size guide';
        obj.imageSrc = LARGE_CUP;
        obj.refText = 'Standard #303 beans';
        obj.subRef = 'tin (8 x 11cm)';
        break;
      case 'extra-large':
        obj.heading = 'Extra Large cup Size guide';
        obj.imageSrc = XL_CUP;
        obj.refText = 'Sweetened condensed';
        obj.subRef = 'milk tin (6 x9cm)';
        break;
      default:
        break;
    }

    setSizeModalDetails(obj);
  };

  const toggleMeasurmentModal = (state: boolean) => {
    setSizeModalDetails({
      ...sizeModalDetails,
      isVisible: state,
    });
  };

  const handleSizeSelect = (sizeItem: any) => {
    if (!sizeItem.available) return;

    // Find the first variant with this size that has stock > 0
    const variantsWithSize = variants.filter(v => v.size === sizeItem.size);
    const availableVariant = variantsWithSize.find(v => v.stock > 0);

    if (availableVariant) {
      onSelectVariant(availableVariant);
    }
  };

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View className="flex-row content-center items-center">
        <PillSectionTitle title="Measurement" />
        <TouchableOpacity
          style={{ marginBottom: SPACING / 2, padding: 2 }}
          className={`bg-[#0D99FF] rounded-3xl ml-2`}
          onPress={handleSetSizeModalDetails}
        >
          <AntDesign name="exclamation" size={15} color="#fff" />
        </TouchableOpacity>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignContent: 'flex-end',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
        }}
      >
        {sizeItems.map(item => (
          <TouchableOpacity
            key={item.size}
            disabled={!item.available}
            onPress={() => handleSizeSelect(item)}
            style={{
              borderWidth: 1,
              borderRadius: 8,
              padding: SPACING / 3,
              marginRight: SPACING / 3,
              minWidth: SPACING * 2,
              alignContent: 'center',
              alignItems: 'center',
              backgroundColor: selectedVariant?.size === item.size ? '#30C04F' : 'transparent',
            }}
            onLayout={event => {
              const { width, height } = event.nativeEvent.layout;
              if (diagonal !== 0) return; // prevents rerendering onLayout
              setDiagonal(calculateDiagonal(width, height));
            }}
          >
            <Text>{item.display}</Text>
            {!item.available && (
              <View
                style={{
                  position: 'absolute',
                  width: diagonal - 8, // Ensure the line spans across the whole button
                  height: 1, // Adjust thickness as needed
                  backgroundColor: '#000', // Change the color as needed
                  top: '80%', // Position vertically centered
                  transform: [{ rotate: '45deg' }], // Rotate to make it diagonal
                }}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>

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

const Delivery = ({ localSelectedUser, productId }) => {
  const navigation: any = useNavigation();
  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignContent: 'flex-end',
        }}
      >
        <PillSectionTitle title="Delivery" />
        <View
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('DeliveryTo', { productId });
            }}
          >
            <Text className="text-black mr-2">
              {localSelectedUser ? localSelectedUser?.userName : 'Select'}
            </Text>
          </TouchableOpacity>
          <AntDesign name="right" size={20} color="black" />
        </View>
      </View>
    </View>
  );
};

const DeliveryAddress = ({ deliveryAddress, productId }) => {
  const navigation: any = useNavigation();

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <PillSectionTitle title="Delivery address" />
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('DeliveryAddress', { productId });
          }}
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View className="mr-2">
            <Text>{deliveryAddress ? deliveryAddress?.addressLine1 : 'select'}</Text>
            <Text>{deliveryAddress ? deliveryAddress?.townCity : ''}</Text>
          </View>
          <AntDesign name="right" size={20} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const PaymentMethod = ({ paymentMethod, productId }) => {
  const navigation: any = useNavigation();

  return (
    <View
      style={{
        marginTop: SPACING,
        paddingHorizontal: SPACING / 2,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <PillSectionTitle title="Payment method" />
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('PaymentMethod', { productId });
          }}
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text className="text-black mr-2">{paymentMethod ? paymentMethod : 'Add'}</Text>
          <AntDesign name="right" size={20} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const OrderSuccessfullModal = ({ isVisible, setIsVisible, navigation, user }: any) => {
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
            height: '50%',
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
            Order Successful
          </Text>
          <Text>Yay, {user?.user?.userName}</Text>
          <Text>Your order has been successfully placed</Text>

          <GREENBAG />

          <TouchableOpacity
            onPress={() => {
              setIsVisible(false);
              navigation.goBack();
            }}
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

const IncrementDecrement = ({
  onIncrement,
  onDecrement,
  count = 1,
  disabled = false,
}: {
  onIncrement: () => void;
  onDecrement: () => void;
  count?: number;
  disabled?: boolean;
}) => {
  const canDecrement = count > 1 && !disabled;
  const canIncrement = !disabled;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignContent: 'center',
        alignItems: 'center',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <TouchableOpacity onPress={onDecrement} disabled={!canDecrement}>
        <AntDesign name="minuscircleo" size={20} color={canDecrement ? '#000' : '#a0a0a0'} />
      </TouchableOpacity>

      <Text
        style={{
          color: '#000',
          marginHorizontal: SPACING / 2,
        }}
      >
        {count}
      </Text>
      <TouchableOpacity onPress={onIncrement} disabled={!canIncrement}>
        <AntDesign name="pluscircleo" size={20} color={canIncrement ? 'black' : '#a0a0a0'} />
      </TouchableOpacity>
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
