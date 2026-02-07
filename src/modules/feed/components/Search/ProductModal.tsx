import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, Modal } from 'react-native';
import ArrowDown from '../../../../../assets/svg/ArrowDown.svg';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Favourite from '../../../../../assets/svg/Favourite';
import Icon from 'react-native-vector-icons/Entypo';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../../store/shopping/shoppingslice';
import { setDirectPurchase } from '../../../../store/shopping/checkoutslice';
import { useNavigation } from '@react-navigation/native';
import CartBagIcon from '../../../../components/CartBagIcon';
import { toast } from 'sonner-native';
import { useProductDetailQuery } from '../../../../services/products/products.query';
import {
  useAddToWishListMutation,
  useRemoveFromWishListMutation,
} from '../../../../services/products/products.mutation';

interface Variant {
  _id: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  image?: string[];
}

interface ProductModalProps {
  visible: boolean;
  onClose: () => void;
  product: {
    _id: string;
    name: string;
    description: string;
    variants: Variant[];
    shop: string;
  } | null;
}

const ProductModal: React.FC<ProductModalProps> = ({ visible, onClose, product }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isWishlist, setIsWishlist] = useState(false);
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const productId = product?._id;
  const addToWishlistMutation = useAddToWishListMutation();
  const removeFromWishlistMutation = useRemoveFromWishListMutation();
  const { data: productData, refetch } = useProductDetailQuery({
    productId,
    enabled: visible && !!productId,
    gcTime: 0,
  });

  // Organize variants by color and size
  const variantsByColor = useMemo(() => {
    if (!product?.variants) return {};
    return product.variants.reduce((acc: { [key: string]: Variant[] }, variant) => {
      if (!acc[variant.color]) {
        acc[variant.color] = [];
      }
      acc[variant.color].push(variant);
      return acc;
    }, {});
  }, [product?.variants]);

  // Get unique colors
  const colors = useMemo(() => Object.keys(variantsByColor).map(color => color), [variantsByColor]);

  // Get available sizes for selected color
  const availableSizes = useMemo(
    () =>
      selectedVariant?.color ? variantsByColor[selectedVariant.color]?.map(v => v.size) || [] : [],
    [selectedVariant?.color, variantsByColor]
  );

  // Set 0th variant as default when product loads
  useEffect(() => {
    if (product?.variants && product.variants.length > 0 && !selectedVariant) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product?.variants]);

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

  // Sync isWishlist from product data when selectedVariant changes
  useEffect(() => {
    if (productData?.wishlist && selectedVariant) {
      const isInWishlist = productData.wishlist.some(
        (item: { product: string }) => item.product === selectedVariant._id
      );
      setIsWishlist(isInWishlist);
    }
  }, [productData?.wishlist, selectedVariant?._id]);

  // Handle color selection
  const handleColorSelect = (color: string) => {
    const variants = variantsByColor[color];
    if (variants && variants.length > 0) {
      setSelectedVariant(variants[0]); // Select first variant of the color
    }
  };

  // Handle size selection
  const handleSizeSelect = (size: string) => {
    if (selectedVariant?.color) {
      const newVariant = variantsByColor[selectedVariant.color]?.find(v => v.size === size);
      if (newVariant) {
        setSelectedVariant(newVariant);
      }
    }
  };

  const handleWishlist = async () => {
    if (!selectedVariant) {
      toast.error('Please select a variant', {
        description: 'You need to select color and size before adding to wishlist',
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
          const msg = (response as { message?: string }).message;
          toast.error(
            typeof msg === 'string' && msg?.trim?.() ? msg : 'Failed to remove from wishlist'
          );
        }
      } else {
        const response = await addToWishlistMutation.mutateAsync(selectedVariant._id);
        if (response.status) {
          setIsWishlist(true);
          toast.success('Product added to wishlist');
        } else {
          const msg = (response as { message?: string }).message;
          toast.error(typeof msg === 'string' && msg?.trim?.() ? msg : 'Failed to add to wishlist');
        }
      }
      refetch();
    } catch (error) {
      console.error('Wishlist error:', error);
      toast.error('Something went wrong');
    }
  };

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
        product,
        variant: selectedVariant,
        quantity,
      })
    );
    toast.success('Item added to cart', {
      description: 'You can view it in your cart',
    });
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
    const productToOrder = {
      _id: product?._id as string,
      name: product?.name as string,
      shopId: product?.shop,
      image:
        selectedVariant?.image?.[0] ||
        product?.variants?.[0]?.image?.[0] ||
        'https://picsum.photos/200',
      price: selectedVariant.price,
      quantity,
      size: selectedVariant.size,
      color: selectedVariant.color,
      variantId: selectedVariant._id,
      stock: selectedVariant.stock,
      inStock: (selectedVariant.stock ?? 0) > 0,
      selected: true,
    };

    dispatch(setDirectPurchase(productToOrder));
    navigation.navigate('CheckoutScreen');
    onClose();
  };

  if (!product) return null;

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/50">
        {/* Header */}
        <View className="p-4 flex-row justify-between items-center mt-4 ">
          <TouchableOpacity onPress={onClose} className="rounded-full p-1 bg-gray-500 opacity-80">
            <AntIcon name="close" size={35} color={'white'} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onClose();
              navigation.navigate('ShopActivity');
            }}
            className="p-2"
          >
            <CartBagIcon />
          </TouchableOpacity>
        </View>

        {/* Product Image */}
        <View className="bg-white rounded-3xl pt-4 mx-6">
          <View className="px-2 mb-2 relative">
            <Image
              source={{
                uri:
                  selectedVariant?.image?.[0] ||
                  product?.variants?.[0]?.image?.[0] ||
                  'https://picsum.photos/200',
              }}
              className="w-full h-56 rounded-xl"
              resizeMode="cover"
            />
            <TouchableOpacity className="absolute right-2 top-2 rounded-lg p-2">
              <ArrowDown />
            </TouchableOpacity>
          </View>

          {/* Product Details */}
          <View className="px-6">
            {/* Name and Price */}
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-lg font-medium text-black flex-1">{product.name}</Text>
              <Text className="text-lg font-bold text-black">
                {selectedVariant ? `${selectedVariant.price}CFA` : 'Select Variant'}
              </Text>
            </View>

            {/* Quantity Selector */}
            <View className="flex-row items-center justify-end mb-2 -mx-2">
              <TouchableOpacity
                onPress={() => !isOutOfStock && quantity > 1 && setQuantity(quantity - 1)}
                disabled={isOutOfStock}
                className={`w-8 h-8 bg-gray-100 rounded-full items-center justify-center ${
                  isOutOfStock ? 'opacity-50' : ''
                }`}
              >
                <Icon name="circle-with-minus" size={25} />
              </TouchableOpacity>
              <Text className="mx-1 text-lg">{quantity}</Text>
              <TouchableOpacity
                onPress={() => {
                  if (isOutOfStock) return;
                  const maxQty = selectedVariant?.stock ?? 0;
                  if (quantity < maxQty) setQuantity(quantity + 1);
                }}
                disabled={isOutOfStock}
                className={`w-8 h-8 bg-gray-100 rounded-full items-center justify-center ${
                  isOutOfStock ? 'opacity-50' : ''
                }`}
              >
                <Icon name="circle-with-plus" size={25} />
              </TouchableOpacity>
              {isOutOfStock && (
                <Text className="ml-2 text-sm text-red-500 font-medium">Out of stock</Text>
              )}
            </View>

            {/* Color Selection */}
            <View className="flex-row flex-wrap mb-3 items-center">
              <Text className="text-lg text-gray-400 mr-2">Colour:</Text>
              {colors.map(color => (
                <TouchableOpacity
                  key={color}
                  onPress={() => handleColorSelect(color)}
                  className={`mr-1 mb-2 px-3 py-1 rounded-lg ${
                    selectedVariant?.color === color ? 'bg-green-700' : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`${
                      selectedVariant?.color === color ? 'text-white' : 'text-black'
                    } font-medium`}
                  >
                    {color}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Size Selection */}
            <View className="flex-row flex-wrap mb-8 items-center">
              <Text className="text-lg text-gray-400 mr-2">Size:</Text>
              {availableSizes.map(size => (
                <TouchableOpacity
                  key={size}
                  onPress={() => handleSizeSelect(size)}
                  className={`mr-1 mb-2 w-8 h-8 rounded-lg items-center justify-center ${
                    selectedVariant?.size === size ? 'bg-green-700' : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`${
                      selectedVariant?.size === size ? 'text-white' : 'text-black'
                    } font-medium`}
                  >
                    {size[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Bottom Buttons */}
        <View className="flex-row p-3 mt-auto bg-white mx-3 mb-4 rounded-full">
          <TouchableOpacity
            onPress={handleWishlist}
            className={`px-2 border-[#FF04F2] border-[1px] mr-2 py-2 rounded-full items-center ${
              isWishlist ? 'bg-[#FF04F2]' : ''
            }`}
          >
            <Favourite
              height={20}
              width={20}
              bgColor={isWishlist ? '#FF04F2' : 'white'}
              borderColor="#FF04F2"
              innerColor={isWishlist ? 'white' : '#FF04F2'}
            />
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
            <Text className="text-white">Order now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ProductModal;
