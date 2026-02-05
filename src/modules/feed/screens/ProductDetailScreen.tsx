import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/Feather';
import Favourite from '../../../../assets/svg/Favourite';
import TickCircle from '../../../../assets/svg/TickCircle.svg';
import Join2SaveModal from '../../auth/screens/Join2SaveModal';
import { ProductCard } from '../../auth/screens/ProductGrid';
import { SearchShopping } from '../components/Search/SearchShopping';
import ProductModal from '../components/Search/ProductModal';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import { setDirectPurchase } from '../../../store/shopping/checkoutslice';
import { toast } from 'sonner-native';
import CartBagIcon from '../../../components/CartBagIcon';
import { productsApi } from '../../../services/products/products.api';
import { useProductDetailQuery } from '../../../services/products/products.query';
import { useRecommendedShoppingQuery } from '../../../services/met/met.query';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import { getApiErrorMessage } from '../../../services/client/error';
interface Variant {
  _id: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  image?: string[];
}

interface ProductDetail {
  _id: string;
  name: string;
  description: string;
  brand: string;
  measurementType: string;
  measurementUnit: string[];
}

const ProductDetailScreen = ({ route }: any) => {
  const { item: routeItem, itemId: routeItemId, initialVariant, Wishlist } = route.params;
  const productId = routeItemId ?? routeItem?._id;
  const navigation: any = useNavigation();
  const isMounted = React.useRef(true);
  const dispatch = useDispatch();
  const addToWishlistMutation = useMutation({
    mutationFn: productsApi.addToWishList,
  });
  const removeFromWishlistMutation = useMutation({
    mutationFn: productsApi.removeFromWishList,
  });
  const getJoinToSaveForVariantMutation = useMutation({
    mutationFn: productsApi.getJoin2SaveForVariant,
  });
  // Consolidated state
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isWishlist, setIsWishlist] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('recommended');
  const [isJoin2SaveModalVisible, setIsJoin2SaveModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [addToCartSuccess, setAddToCartSuccess] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    _id: string;
    name: string;
    description: string;
    variants: Variant[];
    shop: string;
  } | null>(null);
  const [joinToSaveId, setJoinToSaveId] = useState<string | null>(null);
  const [join2SaveGroupData, setJoin2SaveGroupData] = useState<any>(null);
  // Query for product details
  const {
    data: productData,
    isLoading: isProductLoading,
    refetch,
  } = useProductDetailQuery({
    productId,
    gcTime: 0,
  });

  // Handle success side effects (replaces onSuccess callback)
  useEffect(() => {
    if (productData && isMounted.current) {
      // If coming from wishlist, select the specific variant
      console.log(productData, 'productData');
      if (initialVariant) {
        const matchingVariant = productData.variants.find(
          (variant: Variant) =>
            variant.color === initialVariant.color && variant.size === initialVariant.size
        );
        setSelectedVariant(matchingVariant || productData.variants[0]);
      } else {
        // Default behavior
        setSelectedVariant(productData.variants[0]);
      }
    }
  }, [productData, initialVariant]);

  const handleOrderNow = () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select color and size before ordering',
      });
      return;
    }
    if (isOutOfStock) {
      toast.error('Out of stock', {
        description: 'This variant is currently unavailable. Please choose another.',
      });
      return;
    }
    // Extract shop ID - handle both string and Shop object
    const shopId =
      typeof productData?.product?.shop === 'string'
        ? productData.product.shop
        : productData?.product?.shop?._id;

    const productToOrder = {
      _id: productData?.product?._id,
      name: productData?.product?.name,
      shopId: shopId,
      image:
        selectedVariant?.image?.[0] ||
        productData?.variants?.[0]?.image?.[0] ||
        'https://picsum.photos/200',
      price: selectedVariant.price,
      quantity: quantity,
      size: selectedVariant.size,
      color: selectedVariant.color,
      variantId: selectedVariant._id,
      ...(Wishlist && { isWishlist: Wishlist }), // Add Wishlist property if applicable
    };

    // Dispatch the action to set direct purchase mode and product
    dispatch(setDirectPurchase(productToOrder));
    // Navigate to checkout with the current product details
    navigation.navigate('CheckoutScreen');
  };
  // Ensure 0th variant is selected by default when productData loads
  useEffect(() => {
    if (
      productData?.variants &&
      productData.variants.length > 0 &&
      !selectedVariant &&
      !initialVariant
    ) {
      setSelectedVariant(productData.variants[0]);
    }
  }, [productData?.variants]);

  const isOutOfStock = selectedVariant ? (selectedVariant.stock ?? 0) === 0 : false;

  // Sync quantity when selected variant or stock changes
  useEffect(() => {
    if (!selectedVariant) return;
    const stock = selectedVariant.stock ?? 0;
    if (stock === 0) {
      setQuantity(0);
    } else {
      setQuantity(prev => (prev > stock ? stock : prev === 0 ? 1 : prev));
    }
  }, [selectedVariant?._id, selectedVariant?.stock]);

  useEffect(() => {
    if (productData?.wishlist && selectedVariant) {
      const isInWishlist = productData.wishlist.some(item => item.product === selectedVariant._id);
      setIsWishlist(isInWishlist);
    }

    return () => {
      isMounted.current = false;
    };
  }, [selectedVariant]);
  const handleAddToCart = async () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select color and size before adding to cart',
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
    toast.success('Item added to cart');
    // Show success feedback
    setAddToCartSuccess(true);
    setTimeout(() => setAddToCartSuccess(false), 2000);

    // If user is viewing this product from their wishlist, remove it from wishlist after adding to cart.
    if (Wishlist && productData?.wishlist && selectedVariant) {
      const wishlistItem = productData.wishlist.find(item => item.product === selectedVariant._id);
      if (wishlistItem?._id) {
        try {
          const response = await removeFromWishlistMutation.mutateAsync(wishlistItem._id);
          if (response.status) {
            setIsWishlist(false);
            refetch();
          }
        } catch (error) {
          // Keep cart addition successful; wishlist removal is best-effort here.
          console.error('Failed to remove wishlist item after add to cart:', error);
        }
      }
    }
  };
  const { data: recommendedData, isLoading: isRecommendedLoading } = useRecommendedShoppingQuery();

  const handleBackPress = () => {
    // The same navigation logic as in the close button
    if (route.params?.previousScreen === 'FeedMomentsSearchScreen') {
      navigation.navigate('BottomTabs', {
        screen: 'FeedMomentsSearch',
        params: {
          previousScreen: 'FeedMomentsSearchScreen',
        },
      });
    } else {
      navigation.goBack();
    }
    return true; // Prevents default behavior
  };

  const handleViewSeller = React.useCallback(() => {
    const shop = productData?.product?.shop;

    if (shop && typeof shop === 'object' && (shop as any)?._id) {
      navigation.navigate('RestaurentDetail', { item: shop, index: 1 });
      return;
    }

    toast.error('Seller information not available');
  }, [navigation, productData?.product?.shop]);

  const handleJoin2Save = async (productData: any, selectedVariant: any) => {
    try {
      console.log(productData, 'productId');
      // Call the Join 2 Save API
      const response = await getJoinToSaveForVariantMutation.mutateAsync(selectedVariant?._id);

      // Check if the API call was successful
      if (!response.status) {
        toast.error(
          typeof response?.message === 'string' && response.message.trim().length
            ? response.message
            : 'Failed to fetch Join2Save information'
        );
        return;
      }
      console.log(response.data, 'responseData');
      // Check if there are any existing Join 2 Save groups
      const joinToSaveGroups = response.data.joinToSave;

      // Check if no groups exist or creator is null for the 0th index item
      if (joinToSaveGroups.length === 0 || joinToSaveGroups[0]?.users.length === 0) {
        // Store the joinToSaveId and group data if group exists with null creator
        if (joinToSaveGroups.length > 0 && joinToSaveGroups[0]?.creator === null) {
          setJoinToSaveId(joinToSaveGroups[0]._id);
          setJoin2SaveGroupData(joinToSaveGroups[0]);
        } else {
          setJoinToSaveId(null);
          setJoin2SaveGroupData(null);
        }
        // Show the modal
        setIsJoin2SaveModalVisible(true);
      } else {
        // Creator exists, navigate to Join2SaveGroupScreen
        // Extract shop ID - handle both string and Shop object
        const shopIdForJoin2Save =
          typeof productData?.product?.shop === 'string'
            ? productData.product.shop
            : productData?.product?.shop?._id;

        navigation.navigate('Join2SaveGroupScreen', {
          selectedVariant: selectedVariant?._id,
          shopId: shopIdForJoin2Save,
        });
        return;
      }
    } catch (error) {
      console.error('Join 2 Save Error:', error);
      toast.error(getApiErrorMessage(error));
    }
  };
  // Extract shop ID - handle both string and Shop object
  const shopId = React.useMemo(() => {
    if (!productData?.product?.shop) return null;
    return typeof productData.product.shop === 'string'
      ? productData.product.shop
      : productData.product.shop._id;
  }, [productData?.product?.shop]);

  // Query for seller products
  const { data: sellerMenuPayload, isLoading: isSellerLoading } = useRestaurantMenuQuery(
    shopId,
    !!shopId
  );
  const sellerProducts = sellerMenuPayload?.data?.products || [];

  // Organize variants by color
  const variantsByColor = React.useMemo(() => {
    if (!productData?.variants) return {};
    return productData.variants.reduce((acc: { [key: string]: Variant[] }, variant: Variant) => {
      if (!acc[variant.color]) {
        acc[variant.color] = [];
      }
      acc[variant.color].push(variant);
      return acc;
    }, {});
  }, [productData?.variants]);

  // Get unique colors
  const colors = React.useMemo(
    () =>
      Object.keys(variantsByColor).map(color => ({
        name: color,
        code: color,
      })),
    [variantsByColor]
  );

  // Handle color selection
  const handleColorSelect = (colorName: string) => {
    const variants = variantsByColor[colorName];
    if (variants && variants.length > 0) {
      setSelectedVariant(variants[0]); // Select first size by default
    }
  };

  // Handle size selection
  const handleSizeSelect = (size: string) => {
    const variants = variantsByColor[selectedVariant?.color || ''];
    const newVariant = variants?.find(v => v.size === size);
    if (newVariant) {
      setSelectedVariant(newVariant);
    }
  };

  // Get available sizes for selected color
  const availableSizes = React.useMemo(
    () => variantsByColor[selectedVariant?.color || '']?.map(v => v.size) || [],
    [selectedVariant?.color, variantsByColor]
  );

  const renderColorItem = ({ item }: { item: { name: string; code: string } }) => {
    const colorVariants = variantsByColor[item.name];
    const variantImage = colorVariants?.[0]?.image?.[0] || 'https://picsum.photos/203';

    return (
      <TouchableOpacity
        onPress={() => handleColorSelect(item.name)}
        className={`mr-2 border-2 ${
          selectedVariant?.color === item.name ? 'border-blue-500' : 'border-gray-300'
        }`}
      >
        <Image source={{ uri: variantImage }} className="w-12 h-16 flex-1" />
        <Text className="text-xs text-center mt-1 text-black">{item.name}</Text>
      </TouchableOpacity>
    );
  };

  const renderSizeItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      onPress={() => handleSizeSelect(item)}
      className={`mx-1 px-4 py-2 rounded-lg justify-center ${
        selectedVariant?.size === item ? 'bg-[#156319]' : 'bg-gray-200'
      }`}
    >
      <Text className={`${selectedVariant?.size === item ? 'text-white' : 'text-black'}`}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const handleWishlist = async () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select color and size before adding to wishlist',
      });
      return;
    }

    try {
      // Check if current variant is in wishlist array
      const wishlistItem = productData?.wishlist?.find(
        item => item.product === selectedVariant._id
      );

      const isInWishlist = !!wishlistItem;

      if (isInWishlist && wishlistItem) {
        // If in wishlist, remove it using the wishlist item's _id
        const response = await removeFromWishlistMutation.mutateAsync(wishlistItem._id);
        if (response.status) {
          // Update local state
          setIsWishlist(false);
          // Update the product data to reflect the removal
          // if (productData && productData.wishlist) {
          //   const updatedWishlist = productData.wishlist.filter(
          //     item => item._id !== wishlistItem._id
          //   );
          //   // Create a new productData object with updated wishlist
          //   const updatedProductData = {
          //     ...productData,
          //     wishlist: updatedWishlist
          //   };
          //   // Update the cached data if you have a way to do so
          //   // This is a workaround if you can't use queryClient
          // }
          toast.success('Product removed from wishlist');
        } else {
          toast.error(
            typeof response?.message === 'string' && response.message.trim().length
              ? response.message
              : 'Failed to remove from wishlist'
          );
        }
      } else {
        // If not in wishlist, add it
        const response = await addToWishlistMutation.mutateAsync(selectedVariant._id);
        if (response.status) {
          setIsWishlist(true);
          // If you have the returned wishlist item, you could add it to the local data
          if (response.wishlistItem && productData) {
            const updatedWishlist = [...(productData.wishlist || []), response.wishlistItem];
            // Create a new productData object with updated wishlist
            const updatedProductData = {
              ...productData,
              wishlist: updatedWishlist,
            };
            // Update the cached data if you have a way to do so
          }
          toast.success('Product added to wishlist');
        } else {
          toast.error(
            typeof response?.message === 'string' && response.message.trim().length
              ? response.message
              : 'Failed to add to wishlist'
          );
        }
      }
      refetch();
      // Without queryClient, you might need to manually refetch
      // or use a different approach to update your UI
    } catch (error) {
      console.error('Wishlist operation failed:', error);
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isProductLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Loading...</Text>
      </View>
    );
  }

  const renderProducts = () => {
    const products = activeTab === 'recommended' ? recommendedData : sellerProducts;
    const isLoading = activeTab === 'recommended' ? isRecommendedLoading : isSellerLoading;

    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center py-4">
          <Text>Loading products...</Text>
        </View>
      );
    }

    if (!products || products.length === 0) {
      return (
        <View className="flex-1 justify-center items-center py-4">
          <Text>No products found</Text>
        </View>
      );
    }

    return (
      <ScrollView
        contentContainerStyle={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        {products?.map((item: ProductDetail) => (
          <SearchShopping
            key={item._id}
            item={item}
            onPress={() => {
              navigation.navigate('ProductDetailScreen', { item });
            }}
            setModalVisible={() => {
              // Navigate to ProductDetailScreen instead of using modal
              // since ProductDetail doesn't have variants/shop structure
              navigation.navigate('ProductDetailScreen', { item });
            }}
          />
        ))}
      </ScrollView>
    );
  };

  const TabsAndProductsSection = () => (
    <View className="px-4 py-2 border-t border-gray-200 pb-12">
      {/* Tab Headers */}
      <View className="flex-row border-b border-gray-200">
        <TouchableOpacity
          onPress={() => setActiveTab('recommended')}
          className={`mr-4 flex-1 items-center pb-2 ${
            activeTab === 'recommended' ? 'border-b-2 border-black' : ''
          }`}
        >
          <Text className={`${activeTab === 'recommended' ? 'font-bold' : ''}`}>Recommended</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('seller')}
          className={`pb-2 flex-1 items-center ${
            activeTab === 'seller' ? 'border-b-2 border-black' : ''
          }`}
        >
          <Text className={`${activeTab === 'seller' ? 'font-bold' : ''}`}>
            More from this seller
          </Text>
        </TouchableOpacity>
      </View>

      {/* Products Grid */}
      <View className="flex-row flex-wrap justify-between mt-4">{renderProducts()}</View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 bg-white">
          {/* Main product image */}
          <View className="relative bg-gray- z-0">
            <Image
              source={{
                uri:
                  selectedVariant?.image?.[0] ||
                  productData?.variants?.[0]?.image?.[0] ||
                  'https://picsum.photos/200',
              }}
              className="w-full h-96 object-cover"
            />
            <View className="absolute top-[5%] flex-row space-x-2 z-10">
              <View className="flex-row justify-between w-full px-4">
                <TouchableOpacity
                  onPress={handleBackPress}
                  className="rounded-full p-1 bg-gray-500 opacity-80"
                >
                  <AntIcon name="close" size={35} color={'white'} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('ShopActivity')}
                  className="rounded-full"
                >
                  <CartBagIcon />
                </TouchableOpacity>
              </View>
            </View>
          </View>
          {productData?.join2save && productData?.join2save?.isValid && (
            <TouchableOpacity
              onPress={() => handleJoin2Save(productData, selectedVariant)}
              className="bg-[#035244] p-2 px-3 flex-row justify-between"
            >
              <Text className="text-[#FFD000] font-bold">
                Join2Save {productData?.join2save?.discount}%
              </Text>
              <AntIcon name="caretright" size={15} color={'#FFD000'} />
            </TouchableOpacity>
          )}
          {/* Color Options */}
          <FlatList
            horizontal
            data={colors}
            renderItem={renderColorItem}
            keyExtractor={item => item.name}
            showsHorizontalScrollIndicator={false}
            className="px-2 py-2 h-20"
          />

          {/* Product Details */}
          <View className="w-full px-4 mt-2">
            <View className="flex-row justify-between">
              <Text className="text-xl font-semibold flex-shrink pr-4">
                {productData?.product?.name}
              </Text>
              <Text className="text-xl font-bold">
                {selectedVariant ? `${selectedVariant.price}CFA` : ''}
              </Text>
            </View>

            {/* Description */}
            <View className="mt-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg">Description</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={() =>
                      !isOutOfStock && quantity > 1 && setQuantity(quantity - 1)
                    }
                    disabled={isOutOfStock}
                    className={isOutOfStock ? 'opacity-50' : ''}
                  >
                    <Icon name="minus-circle" size={25} />
                  </TouchableOpacity>
                  <Text className="mx-3 text-lg">{quantity}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      if (isOutOfStock) return;
                      const maxQty = selectedVariant?.stock ?? 0;
                      if (quantity < maxQty) setQuantity(quantity + 1);
                    }}
                    disabled={isOutOfStock}
                    className={isOutOfStock ? 'opacity-50' : ''}
                  >
                    <Icon name="plus-circle" size={25} />
                  </TouchableOpacity>
                  {isOutOfStock && (
                    <Text className="ml-2 text-sm text-red-500 font-medium">Out of stock</Text>
                  )}
                </View>
              </View>
              <Text className="text-gray-600 mt-4">{productData?.product?.description}</Text>
            </View>

            {/* Size Measurement */}
            <View className="flex-row items-center mt-4">
              <View className="bg-[#F6F6F6] p-2 rounded-full justify-center mr-3">
                <Text className="text-black font-bold">Measurement</Text>
              </View>
              <FlatList
                horizontal
                data={availableSizes}
                renderItem={renderSizeItem}
                keyExtractor={item => item}
                showsHorizontalScrollIndicator={false}
                className="py-3"
              />
            </View>

            {/* Rest of your UI components... */}
          </View>
          <View className="px-4 py-2 border-t border-gray-200">
            <View className="bg-[#F6F6F6] p-2 px-3 rounded-full self-start">
              <Text className="text-black font-bold text-xs">About the seller</Text>
            </View>
            <View className="flex-row items-center justify-between mt-2">
              <View className="flex-row items-center">
                <Image
                  source={{
                    uri:
                      typeof productData?.product?.shop === 'object' &&
                      productData?.product?.shop?.coverImage
                        ? productData.product.shop.coverImage
                        : 'https://picsum.photos/50',
                  }}
                  className="w-10 h-10 rounded-full"
                />
                <View className="ml-2">
                  <Text className="font-semibold">
                    {typeof productData?.product?.shop === 'object' &&
                    productData?.product?.shop?.name
                      ? productData.product.shop.name
                      : 'Shop name'}
                  </Text>
                  <View className="flex-row items-center">
                    <Text>4.0 ★</Text>
                    <Text className="text-gray-500 ml-1">(6)</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={handleViewSeller}>
                <Text className="text-blue-500">View more</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Security and Privacy */}
          <View className="px-4 py-2 border-t border-gray-200">
            <View className="bg-[#F6F6F6] p-2 px-3 rounded-full self-start">
              <Text className="text-black font-bold">Security and Privacy</Text>
            </View>
            <View className="flex-row justify-between py-1">
              <View className="flex-1">
                <View className="flex-row items-center flex-shrink py-1">
                  <Text className="text-xs">On time Delivery</Text>
                  <TickCircle />
                </View>
                <View className="flex-row items-center flex-shrink py-1">
                  <Text className="text-xs">Safe and secure payment</Text>
                  <TickCircle />
                </View>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center flex-shrink py-1">
                  <Text className="text-xs">Free return if item damaged</Text>
                  <TickCircle />
                </View>
                <View className="flex-row items-center flex-shrink py-1">
                  <Text className="text-xs">100% Transparent reviews and ratings</Text>
                  <TickCircle />
                </View>
              </View>
            </View>
          </View>

          {/* Reviews with Videos */}
          <View className="px-4 py-2 border-t border-gray-200">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-lg font-semibold">Reviews</Text>
              <View className="flex-row items-center">
                <Text className="font-bold">4.0 ★</Text>
                <Text className="text-gray-500 ml-1">(6)</Text>
                {/* <View className={`pl-3 ${!showReviews && 'rotate-180 pr-3 pl-0'}`}>
                  <Icon name='chevron-up' size={25} />
                </View> */}
              </View>
            </View>
            {/* {showReviews && (
              <FlatList
                horizontal
                data={reviews}
                keyExtractor={(item) => item.id.toString()}
                showsHorizontalScrollIndicator={false}
                renderItem={renderReviewItem}
              />
            )} */}
          </View>

          {/* Tabs and Products Section */}
          <TabsAndProductsSection />
          <ProductModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            product={selectedProduct}
          />
          <Join2SaveModal
            productData={productData}
            selectedVariant={selectedVariant}
            joinToSaveId={joinToSaveId}
            join2SaveGroupData={join2SaveGroupData}
            visible={isJoin2SaveModalVisible}
            onClose={() => setIsJoin2SaveModalVisible(false)}
          />

          {/* Rest of your existing UI components */}
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View className="flex-row p-4 border-t border-gray-200 absolute bottom-0 left-0 right-0 bg-white">
        <TouchableOpacity
          onPress={handleWishlist}
          className={`px-4 border-[#FF04F2] border-[1px] mr-2 py-2 rounded-full items-center ${
            isWishlist ? 'bg-[#FF04F2]' : 'bg-white'
          }`}
        >
          <Favourite height={20} width={20} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex-1 mr-2 py-2 rounded-full items-center ${
            isOutOfStock ? 'bg-gray-300 opacity-60' : 'bg-gray-200'
          }`}
        >
          <Text className={isOutOfStock ? 'text-gray-500' : ''}>Add to cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleOrderNow}
          disabled={isOutOfStock}
          className={`flex-1 ml-2 py-2 rounded-full items-center ${
            isOutOfStock ? 'bg-red-300 opacity-60' : 'bg-red-500'
          }`}
        >
          <Text className="text-white">
            {Wishlist ? 'Buy & send Gift' : 'Order now'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ProductDetailScreen;
