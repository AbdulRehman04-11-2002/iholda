import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import ImageViewing from 'react-native-image-viewing';
import Modal from 'react-native-modal';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Box from '../../../../assets/svg/box.svg';
import Favourite from '../../../../assets/svg/Favourite';
import TickCircle from '../../../../assets/svg/TickCircle.svg';
import Join2SaveModal from '../../auth/screens/Join2SaveModal';
import { SearchShopping } from '../components/Search/SearchShopping';
import { ReviewItem } from '../components/ReviewItem';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, addToLiveCart } from '../../../store/shopping/shoppingslice';
import { setDirectPurchase } from '../../../store/shopping/checkoutslice';
import { toast } from 'sonner-native';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import Screen from '../../../components/Screen';
import MoneyText from '../../../components/price/MoneyText';
import {
  useProductDetailQuery,
  useProductReviewsInfiniteQuery,
} from '../../../services/products/products.query';
import { useRecommendedShoppingQuery } from '../../../services/met/met.query';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import { getApiErrorMessage } from '../../../services/client/error';
import {
  useGetJoinToSaveForVariantMutation,
  useShareProductMutation,
  useToggleWishlistMutation,
} from '../../../services/products/products.mutation';
import { useToggleBookmarkMutation } from '../../../services/bookmarks/bookmarks.mutation';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type { RootState } from '../../../store/store';
import { useQueryClient } from '@tanstack/react-query';
import { productsKeys } from '../../../services/products/products.keys';
import { profileKeys } from '../../../services/profile/profile.keys';
import CartBagIcon from '../../../components/CartBagIcon';
import Entypo from 'react-native-vector-icons/Entypo';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';

interface Variant {
  _id: string;
  color: string;
  size?: string | number | null;
  price: number;
  stock: number;
  image?: string[];
  discount?: {
    discount?: number;
    discountType?: string;
  };
}

interface ProductDetail {
  _id: string;
}

type WishlistOwnerRouteParam = {
  _id?: string;
  userName?: string;
  photo?: string | { mediaId: string; mediaType?: string } | null;
};

const clampQuantity = (quantity: number, maxQuantity: number) => {
  if (maxQuantity <= 0) return 0;
  return Math.min(Math.max(quantity, 1), maxQuantity);
};

const getMeasurementLabel = (size?: string | number | null) => {
  const normalizedSize = String(size ?? '').trim();
  return normalizedSize.length > 0 ? normalizedSize : 'N/L';
};

const getColorLabel = (color?: string | null) => {
  const normalizedColor = String(color ?? '').trim();
  return normalizedColor.length > 0 ? normalizedColor : 'N/L';
};

const resolveProfileImageUri = (
  photo?: string | { mediaId: string; mediaType?: string } | null
) => {
  if (!photo) return 'https://picsum.photos/200';
  if (typeof photo === 'string') {
    return /^https?:\/\//i.test(photo) ? photo : getImageLink(photo);
  }
  if (typeof photo?.mediaId === 'string' && photo.mediaId.length > 0) {
    return getImageLink(photo.mediaId);
  }
  return 'https://picsum.photos/200';
};

type ProductQuantityControlProps = {
  initialQuantity: number;
  maxQuantity: number;
  onQuantityChange: (quantity: number) => void;
};

const ProductQuantityControl = React.memo(
  ({ initialQuantity, maxQuantity, onQuantityChange }: ProductQuantityControlProps) => {
    const [localQuantity, setLocalQuantity] = useState(() =>
      clampQuantity(initialQuantity, maxQuantity)
    );
    const isOutOfStock = maxQuantity <= 0;

    useEffect(() => {
      const nextQuantity = clampQuantity(initialQuantity, maxQuantity);
      setLocalQuantity(currentQuantity =>
        currentQuantity === nextQuantity ? currentQuantity : nextQuantity
      );
      onQuantityChange(nextQuantity);
    }, [initialQuantity, maxQuantity, onQuantityChange]);

    const handleDecrease = React.useCallback(() => {
      setLocalQuantity(currentQuantity => {
        if (currentQuantity <= 1) return currentQuantity;
        const nextQuantity = currentQuantity - 1;
        onQuantityChange(nextQuantity);
        return nextQuantity;
      });
    }, [onQuantityChange]);

    const handleIncrease = React.useCallback(() => {
      setLocalQuantity(currentQuantity => {
        if (currentQuantity >= maxQuantity) return currentQuantity;
        const nextQuantity = currentQuantity + 1;
        onQuantityChange(nextQuantity);
        return nextQuantity;
      });
    }, [maxQuantity, onQuantityChange]);

    return (
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={handleDecrease}
          disabled={isOutOfStock}
          className={isOutOfStock ? 'opacity-50' : ''}
        >
          <Icon name="minus-circle" size={25} />
        </TouchableOpacity>
        <Text className="mx-3 text-lg">{localQuantity}</Text>
        <TouchableOpacity
          onPress={handleIncrease}
          disabled={isOutOfStock}
          className={isOutOfStock ? 'opacity-50' : ''}
        >
          <Icon name="plus-circle" size={25} />
        </TouchableOpacity>
        {isOutOfStock && (
          <Text className="ml-2 text-sm text-red-500 font-medium">Out of stock</Text>
        )}
      </View>
    );
  }
);

const ProductDetailScreen = ({ route }: any) => {
  const DESCRIPTION_PREVIEW_LINES = 2;
  const { top, bottom: safeBottom } = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const {
    item: routeItem,
    itemId: routeItemId,
    initialVariant,
    Wishlist,
    wishlistOwner,
    channelName: liveChannelName,
    liveSellerId,
    isSellLive = false,
  }: {
    item?: any;
    itemId?: string;
    initialVariant?: any;
    Wishlist?: boolean;
    wishlistOwner?: WishlistOwnerRouteParam;
    channelName?: string;
    liveSellerId?: string;
    isSellLive?: boolean;
  } = route.params ?? {};
  const productId = routeItemId ?? routeItem?._id;
  const navigation: any = useNavigation();
  const isMounted = React.useRef(true);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const sellLiveCartCount = useSelector(
    (state: RootState) => state.shoppingSlice.live.totalQuantity
  );
  const toggleWishlistMutation = useToggleWishlistMutation();
  const getJoinToSaveForVariantMutation = useGetJoinToSaveForVariantMutation();
  const shareProductMutation = useShareProductMutation();
  const toggleBookmarkMutation = useToggleBookmarkMutation();
  // Consolidated state
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isWishlist, setIsWishlist] = useState(false);
  const [isProductBookmarked, setIsProductBookmarked] = useState(false);
  const [activeTab, setActiveTab] = useState('recommended');
  const [isJoin2SaveModalVisible, setIsJoin2SaveModalVisible] = useState(false);
  const [joinToSaveId, setJoinToSaveId] = useState<string | null>(null);
  const [join2SaveGroupData, setJoin2SaveGroupData] = useState<any>(null);
  const [showReviews, setShowReviews] = useState(true);
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [shareProductModalVisible, setShareProductModalVisible] = useState(false);
  const [isSizeGuideModalVisible, setIsSizeGuideModalVisible] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isDescriptionOverflowing, setIsDescriptionOverflowing] = useState(false);
  const normalizedWishlistOwnerId =
    typeof wishlistOwner?._id === 'string' ? wishlistOwner._id : undefined;
  const normalizedWishlistOwnerName =
    typeof wishlistOwner?.userName === 'string'
      ? wishlistOwner.userName.replace(/^@+/, '').trim()
      : '';
  const isWishlistCheckoutFlow = Boolean(Wishlist);
  const isOtherUserWishlistFlow = Boolean(
    isWishlistCheckoutFlow && normalizedWishlistOwnerId && normalizedWishlistOwnerName
  );
  const wishlistOwnerPhotoUri = resolveProfileImageUri(wishlistOwner?.photo);
  const wishlistOwnerHandle = normalizedWishlistOwnerName
    ? `@${normalizedWishlistOwnerName}`
    : '@receiver';
  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const quantityRef = React.useRef(1);
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  // Query for product details
  const {
    data: productData,
    isLoading: isProductLoading,
    refetch,
  } = useProductDetailQuery({
    productId,
    gcTime: 0,
  });

  const bookmarkCount = productData?.product?.bookmarkedBy?.length ?? 0;
  const shareCount = productData?.product?.sharedBy?.length ?? 0;

  const invalidateWishlistRelatedQueries = React.useCallback(async () => {
    const currentProductId = productData?.product?._id ?? productId;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: productsKeys.wishlist() }),
      queryClient.invalidateQueries({ queryKey: profileKeys.all() }),
      currentProductId
        ? queryClient.invalidateQueries({ queryKey: productsKeys.detail(currentProductId) })
        : queryClient.invalidateQueries({
            predicate: query =>
              Array.isArray(query.queryKey) &&
              query.queryKey[0] === productsKeys.all()[0] &&
              query.queryKey[1] === 'detail',
          }),
    ]);
  }, [productData?.product?._id, productId, queryClient]);

  // Handle success side effects (replaces onSuccess callback)
  useEffect(() => {
    if (productData && isMounted.current) {
      // If coming from wishlist, select the specific variant
      if (initialVariant) {
        const matchingVariant = productData.variants.find(
          (variant: Variant) =>
            getColorLabel(variant.color) === getColorLabel(initialVariant.color) &&
            variant.size === initialVariant.size
        );
        setSelectedVariant(matchingVariant || productData.variants[0]);
      } else {
        // Default behavior
        setSelectedVariant(productData.variants[0]);
      }
    }
  }, [productData, initialVariant]);

  const variantPricing = useMemo(() => {
    const basePrice = Math.max(0, Number(selectedVariant?.price ?? 0));
    const discountType = String(selectedVariant?.discount?.discountType ?? '').toLowerCase();
    const discountPercent = Math.min(
      100,
      Math.max(0, Number(selectedVariant?.discount?.discount ?? 0))
    );
    const isProductDiscount =
      (discountType === 'product-discount' || discountType === 'livestream-discount') &&
      basePrice > 0 &&
      discountPercent > 0;
    const effectivePrice = isProductDiscount
      ? Math.max(0, basePrice - (basePrice * discountPercent) / 100)
      : basePrice;

    return {
      isProductDiscount,
      effectivePrice,
    };
  }, [
    selectedVariant?.discount?.discount,
    selectedVariant?.discount?.discountType,
    selectedVariant?.price,
  ]);

  const handleViewWishlistOwner = React.useCallback(() => {
    if (!normalizedWishlistOwnerId) return;

    navigation.navigate('OtherUserProfileMain', {
      profileUserId: normalizedWishlistOwnerId,
    });
  }, [navigation, normalizedWishlistOwnerId]);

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
    if (isSellLive && (!liveChannelName || !liveSellerId)) {
      toast.error('Live order session is unavailable. Please reopen this product from the stream.');
      return;
    }
    const selectedQuantity = quantityRef.current;
    // Extract shop ID - handle both string and Shop object
    const shopId =
      typeof productData?.product?.shop === 'string'
        ? productData.product.shop
        : productData?.product?.shop?._id;
    const selectedSize = getMeasurementLabel(selectedVariant.size);
    const selectedColor = getColorLabel(selectedVariant.color);

    const productToOrder = {
      _id: productData?.product?._id,
      name: productData?.product?.name,
      shopId: shopId,
      image:
        selectedVariant?.image?.[0] ||
        productData?.variants?.[0]?.image?.[0] ||
        'https://picsum.photos/200',
      price: variantPricing.effectivePrice,
      quantity: selectedQuantity,
      size: selectedSize,
      color: selectedColor,
      variantId: selectedVariant._id,
      stock: selectedVariant.stock,
      inStock: (selectedVariant.stock ?? 0) > 0,
      selected: true,
      ...(isWishlistCheckoutFlow ? { isWishlist: true } : {}),
    };

    // Dispatch the action to set direct purchase mode and product
    dispatch(setDirectPurchase(productToOrder));
    // Navigate to checkout with the current product details
    navigation.navigate('CheckoutScreen', {
      checkoutSource: isSellLive ? 'sellLive' : 'default',
      channelName: isSellLive ? liveChannelName ?? null : undefined,
      liveSellerId: isSellLive ? liveSellerId ?? null : undefined,
      selectedUserId: isOtherUserWishlistFlow ? normalizedWishlistOwnerId : undefined,
      selectedUser: isOtherUserWishlistFlow
        ? {
            _id: normalizedWishlistOwnerId,
            userName: normalizedWishlistOwnerName,
            photo: wishlistOwner?.photo ?? null,
          }
        : undefined,
      deliveryAddress: isOtherUserWishlistFlow ? `@${normalizedWishlistOwnerName}` : undefined,
    });
  };
  // Ensure variant is selected by default when productData loads
  useEffect(() => {
    if (productData?.variants && productData.variants.length > 0 && !selectedVariant) {
      // If initialVariant is provided, find matching variant, otherwise use first
      if (initialVariant) {
        const matchingVariant = productData.variants.find(
          (v: Variant) => v._id === initialVariant._id || v._id === initialVariant
        );
        setSelectedVariant(matchingVariant || productData.variants[0]);
      } else {
        setSelectedVariant(productData.variants[0]);
      }
    }
  }, [productData?.variants, initialVariant]);

  useEffect(() => {
    setIsDescriptionExpanded(false);
    setIsDescriptionOverflowing(false);
  }, [productData?.product?._id, productData?.product?.description]);

  const isOutOfStock = selectedVariant ? (selectedVariant.stock ?? 0) === 0 : false;
  const quantityControlInitialValue = selectedVariant
    ? clampQuantity(quantityRef.current, selectedVariant.stock ?? 0)
    : 0;
  const handleQuantityChange = React.useCallback((nextQuantity: number) => {
    quantityRef.current = nextQuantity;
  }, []);

  useEffect(() => {
    if (productData?.wishlist && selectedVariant) {
      const isInWishlist = productData.wishlist.some(item => item.product === selectedVariant._id);
      setIsWishlist(isInWishlist);
    }

    const serverBookmarkFlag = Boolean(
      (productData as any)?.product?.isBookmarked ??
        (productData as any)?.product?.bookmarkDetails?.isBookmarked
    );
    setIsProductBookmarked(serverBookmarkFlag);

    return () => {
      isMounted.current = false;
    };
  }, [productData, selectedVariant]);

  const handleHeaderBookmark = async () => {
    const currentProductId = productData?.product?._id ?? productId;
    if (!currentProductId) return;
    if (toggleBookmarkMutation.isPending) return;

    try {
      await toggleBookmarkMutation.mutateAsync({
        entity: currentProductId,
        entityType: 'product',
      });
      setIsProductBookmarked(current => !current);
      toast.success(isProductBookmarked ? 'Removed from bookmarks' : 'Bookmarked');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const openShareUsersModal = () => {
    const currentProductId = productData?.product?._id ?? productId;
    if (!currentProductId) {
      toast.error('Unable to share this product right now');
      return;
    }
    setIsShareUserListVisible(true);
  };

  const shareProduct = async () => {
    if (shareProductMutation.isPending) return;
    const receiver = selectedUsers[0]?._id;
    const currentProductId = productData?.product?._id ?? productId;
    if (!receiver || !currentProductId) return;

    setShareProductModalVisible(false);
    setIsShareUserListVisible(false);

    try {
      await shareProductMutation.mutateAsync({
        productId: currentProductId,
        receiver,
      });
      setSelectedUsers([]);
      toast.success('Product shared');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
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
    if (isSellLive && (!liveChannelName || !liveSellerId)) {
      toast.error('Live order session is unavailable. Please reopen this product from the stream.');
      return;
    }
    const selectedQuantity = quantityRef.current;

    const variantForCheckout = {
      ...selectedVariant,
      color: getColorLabel(selectedVariant.color),
      size: getMeasurementLabel(selectedVariant.size),
      price: variantPricing.effectivePrice,
    };

    if (isSellLive) {
      dispatch(
        addToLiveCart({
          product: productData?.product,
          variant: variantForCheckout,
          quantity: selectedQuantity,
          channelName: liveChannelName ?? null,
          liveSellerId: liveSellerId ?? null,
        })
      );
    } else {
      dispatch(
        addToCart({
          product: productData?.product,
          variant: variantForCheckout,
          quantity: selectedQuantity,
        })
      );
    }
    toast.success('Item added to cart');

    // If user is viewing this product from their wishlist, remove it from wishlist after adding to cart.
    if (isWishlistCheckoutFlow && productData?.wishlist && selectedVariant) {
      const wishlistItem = productData.wishlist.find(item => item.product === selectedVariant._id);
      if (wishlistItem) {
        try {
          const response = await toggleWishlistMutation.mutateAsync(selectedVariant._id);
          if (response.status) {
            setIsWishlist(false);
            await invalidateWishlistRelatedQueries();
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

  // Query for product reviews
  const {
    data: reviewsData,
    isLoading: isReviewsLoading,
    fetchNextPage: fetchNextReviews,
    hasNextPage: hasMoreReviews,
  } = useProductReviewsInfiniteQuery({
    productId,
    enabled: !!productId,
  });

  // Flatten reviews from infinite query pages
  const allReviews = useMemo(() => {
    return reviewsData?.pages?.flatMap(page => page.reviews) || [];
  }, [reviewsData]);

  // Calculate average rating
  const averageRating = useMemo(() => {
    if (!allReviews || allReviews.length === 0) return 0;
    const total = allReviews.reduce((sum, review) => sum + (review.star || 0), 0);
    return (total / allReviews.length).toFixed(1);
  }, [allReviews]);

  const totalReviewsCount = reviewsData?.pages?.[0]?.pagination?.totalItems || allReviews.length;

  // Get all variant images for the image viewer
  const variantImages = useMemo(() => {
    const images = selectedVariant?.image || productData?.variants?.[0]?.image || [];
    return images.map((uri: string) => ({ uri }));
  }, [selectedVariant?.image, productData?.variants]);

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
      // Check if there are any existing Join 2 Save groups
      const joinToSaveGroups = response.data.joinToSave;
      const firstGroup = joinToSaveGroups?.[0];

      if (!firstGroup) {
        setJoinToSaveId(null);
        setJoin2SaveGroupData(null);
        setIsJoin2SaveModalVisible(true);
        return;
      }

      // Always preserve the backend group ID when a group exists.
      setJoinToSaveId(firstGroup._id ?? null);
      setJoin2SaveGroupData(firstGroup);

      // If placeholder group has no creator yet, show the "start" modal.
      if (firstGroup?.creator === null) {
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
      const colorKey = getColorLabel(variant.color);
      if (!acc[colorKey]) {
        acc[colorKey] = [];
      }
      acc[colorKey].push(variant);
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
  const colorOptions = React.useMemo(() => colors.filter(color => color.name !== 'N/L'), [colors]);
  const hasMeaningfulColorOptions = colorOptions.length > 0;
  const showNoColorLabel = getColorLabel(selectedVariant?.color) === 'N/L';

  // Handle color selection
  const handleColorSelect = (colorName: string) => {
    const variants = variantsByColor[colorName];
    if (variants && variants.length > 0) {
      setSelectedVariant(variants[0]); // Select first size by default
    }
  };

  // Handle size selection
  const handleSizeSelect = (size: string) => {
    const variants = variantsByColor[getColorLabel(selectedVariant?.color)];
    const newVariant = variants?.find((v: Variant) => getMeasurementLabel(v.size) === size);
    if (newVariant) {
      setSelectedVariant(newVariant);
    }
  };

  // Get available sizes for selected color
  const availableSizes = React.useMemo<string[]>(
    () =>
      Array.from(
        new Set(
          (variantsByColor[getColorLabel(selectedVariant?.color)] || []).map((v: Variant) =>
            getMeasurementLabel(v.size)
          )
        )
      ),
    [selectedVariant?.color, variantsByColor]
  );

  const isCupMeasurement = React.useMemo(() => {
    const unit = productData?.product?.measurementTypeUnit?.toLowerCase() || '';
    if (unit.includes('cup')) return true;
    return (
      productData?.variants?.some((v: Variant) =>
        String(v.size ?? '')
          .toLowerCase()
          .includes('cup')
      ) ?? false
    );
  }, [productData?.product?.measurementTypeUnit, productData?.variants]);

  const getCupInfo = (size?: string | number | null) => {
    const s = String(size ?? '').toLowerCase();
    if (s.includes('small')) {
      return {
        image: require('../../../../assets/smallcup.png'),
        label: 'Small cup',
        ref: 'Small tin tomato paste container',
      };
    }
    if (s.includes('medium')) {
      return {
        image: require('../../../../assets/mediumcup.png'),
        label: 'Medium cup',
        ref: 'Medium tin tomato paste container',
      };
    }
    if (s.includes('large')) {
      const isXLarge = s.includes('xlarge') || s.includes('x large') || s.includes('extra large');
      return {
        image: require('../../../../assets/largecup.png'),
        label: isXLarge ? 'XLarge cup' : 'Large cup',
        ref: 'Large tin tomato paste container',
      };
    }
    return null;
  };

  const renderColorItem = ({ item }: { item: { name: string; code: string } }) => {
    const colorVariants = variantsByColor[item.name];
    const variantImage = colorVariants?.[0]?.image?.[0] || 'https://picsum.photos/203';

    return (
      <TouchableOpacity
        onPress={() => handleColorSelect(item.name)}
        className={`mr-2 border-2 ${
          getColorLabel(selectedVariant?.color) === item.name
            ? 'border-blue-500'
            : 'border-gray-300'
        }`}
      >
        <Image source={{ uri: variantImage }} className="w-12 h-16" resizeMode="cover" />
        <Text className="text-xs text-center mt-1 text-black">{item.name}</Text>
      </TouchableOpacity>
    );
  };

  const renderSizeItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      onPress={() => handleSizeSelect(item)}
      className={`mx-1 px-4 py-2 rounded-lg justify-center ${
        getMeasurementLabel(selectedVariant?.size) === item ? 'bg-[#156319]' : 'bg-gray-200'
      }`}
    >
      <Text
        className={`${
          getMeasurementLabel(selectedVariant?.size) === item ? 'text-white' : 'text-black'
        }`}
      >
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
      const isInWishlist = Boolean(
        productData?.wishlist?.find(item => item.product === selectedVariant._id)
      );
      const response = await toggleWishlistMutation.mutateAsync(selectedVariant._id);

      if (response.status) {
        setIsWishlist(!isInWishlist);
        await invalidateWishlistRelatedQueries();
        toast.success(isInWishlist ? 'Product removed from wishlist' : 'Product added to wishlist');
      } else {
        toast.error(
          typeof response?.message === 'string' && response.message.trim().length
            ? response.message
            : isInWishlist
            ? 'Failed to remove from wishlist'
            : 'Failed to add to wishlist'
        );
      }
      refetch();
    } catch (error) {
      console.error('Wishlist operation failed:', error);
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isProductLoading) {
    return (
      <Screen
        background="white"
        topInset="none"
        statusBarStyle="light-content"
        statusBarBackgroundColor="transparent"
      >
        <View className="flex-1 justify-center items-center pb-16">
          <SearchingSvg width={stateIllustrationWidth} label="Loading product..." />
        </View>
      </Screen>
    );
  }

  const renderProducts = () => {
    const products = activeTab === 'recommended' ? recommendedData : sellerProducts;
    const isLoading = activeTab === 'recommended' ? isRecommendedLoading : isSellerLoading;

    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center py-4">
          <SearchingSvg width={stateIllustrationWidth} label="Loading products..." />
        </View>
      );
    }

    if (!products || products.length === 0) {
      return (
        <View className="flex-1 justify-center items-center py-4">
          <NoItemsFoundSvg width={stateIllustrationWidth} label="No products found" />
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
              navigation.navigate('ProductDetailScreen', {
                item,
                ...(isSellLive
                  ? {
                      isSellLive: true,
                      channelName: liveChannelName ?? null,
                      liveSellerId: liveSellerId ?? null,
                    }
                  : {}),
              });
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
    <Screen
      background="white"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 bg-white">
          {/* Main product image */}
          <View className="relative bg-gray- z-0">
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setImageViewerIndex(0);
                setIsImageViewerVisible(true);
              }}
            >
              <Image
                source={{
                  uri:
                    selectedVariant?.image?.[0] ||
                    productData?.variants?.[0]?.image?.[0] ||
                    'https://picsum.photos/200',
                }}
                className="w-full h-96"
                resizeMode="cover"
              />
            </TouchableOpacity>
            <View style={[styles.imageHeader, { top: top + 8 }]}>
              <View style={styles.imageHeaderRow}>
                <TouchableOpacity
                  onPress={handleBackPress}
                  activeOpacity={0.85}
                  style={styles.headerCloseButton}
                >
                  <AntIcon name="close" size={28} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (isSellLive) {
                      navigation.navigate('CheckoutScreen', {
                        checkoutSource: 'sellLive',
                        channelName: liveChannelName ?? null,
                        liveSellerId: liveSellerId ?? null,
                      });
                      return;
                    }

                    navigation.navigate('ShopActivity');
                  }}
                  activeOpacity={0.85}
                  style={styles.headerCartButton}
                >
                  <CartBagIcon count={isSellLive ? sellLiveCartCount : undefined} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.floatingActionColumn}>
              <View style={styles.floatingActionItem}>
                <TouchableOpacity
                  onPress={openShareUsersModal}
                  activeOpacity={0.8}
                  style={styles.floatingActionButton}
                >
                  <AntIcon name="sharealt" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.floatingActionCount}>{shareCount}</Text>
              </View>
              <View style={styles.floatingActionItemSpaced}>
                <TouchableOpacity
                  onPress={handleHeaderBookmark}
                  activeOpacity={0.8}
                  style={styles.floatingActionButton}
                >
                  <FontAwesome
                    name={isProductBookmarked ? 'bookmark' : 'bookmark-o'}
                    size={20}
                    color={'#ffffff'}
                  />
                </TouchableOpacity>
                <Text style={styles.floatingActionCount}>{bookmarkCount}</Text>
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
          {hasMeaningfulColorOptions && (
            <FlatList
              horizontal
              data={colorOptions}
              renderItem={renderColorItem}
              keyExtractor={item => item.name}
              showsHorizontalScrollIndicator={false}
              className="px-2 py-2 h-20"
            />
          )}

          {/* Product Details */}
          <View className="w-full px-4 mt-2">
            <View className="flex-row justify-between items-start">
              <Text className="text-xl font-semibold flex-shrink pr-4">
                {productData?.product?.name}
              </Text>
              <View className="items-end max-w-[45%]">
                {selectedVariant && variantPricing.isProductDiscount ? (
                  <>
                    <MoneyText
                      amount={selectedVariant?.price ?? 0}
                      sourceCurrency="USD"
                      className="text-sm text-gray-500 line-through"
                      numberOfLines={1}
                    />
                    <MoneyText
                      amount={variantPricing.effectivePrice}
                      sourceCurrency="USD"
                      className="text-xl font-bold text-red-500"
                      numberOfLines={1}
                    />
                  </>
                ) : (
                  <MoneyText
                    amount={selectedVariant ? variantPricing.effectivePrice : 0}
                    sourceCurrency="USD"
                    className="text-xl font-bold"
                    numberOfLines={1}
                  />
                )}
              </View>
            </View>

            {/* Description */}
            <View className="mt-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg">Description</Text>
                <ProductQuantityControl
                  key={selectedVariant?._id ?? 'no-variant'}
                  initialQuantity={quantityControlInitialValue}
                  maxQuantity={selectedVariant?.stock ?? 0}
                  onQuantityChange={handleQuantityChange}
                />
              </View>
              <Text
                style={{ position: 'absolute', left: 0, right: 0, opacity: 0 }}
                onTextLayout={({ nativeEvent }) => {
                  const hasOverflow = nativeEvent.lines.length > DESCRIPTION_PREVIEW_LINES;
                  if (hasOverflow !== isDescriptionOverflowing) {
                    setIsDescriptionOverflowing(hasOverflow);
                  }
                }}
              >
                {productData?.product?.description}
              </Text>
              <Text
                className="text-gray-600 mt-4"
                numberOfLines={isDescriptionExpanded ? undefined : DESCRIPTION_PREVIEW_LINES}
              >
                {productData?.product?.description}
              </Text>
              {isDescriptionOverflowing && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsDescriptionExpanded(prev => !prev)}
                >
                  <Text className="mt-2 font-bold text-black">
                    {isDescriptionExpanded ? 'View Less' : '...View More'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Size Measurement */}
            <View className="flex-row items-center mt-4">
              <View style={{ paddingTop: 8, paddingRight: 8, marginRight: 6 }}>
                <View className="bg-[#F6F6F6] p-2 rounded-full justify-center">
                  <Text className="text-black font-bold">Measurement</Text>
                </View>
                {isCupMeasurement && (
                  <TouchableOpacity
                    onPress={() => setIsSizeGuideModalVisible(true)}
                    activeOpacity={0.7}
                    style={{ position: 'absolute', top: 0, right: 0 }}
                  >
                    <AntIcon name="infocirlce" size={18} color="#3B82F6" />
                  </TouchableOpacity>
                )}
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
            {showNoColorLabel && (
              <View className="flex-row items-center mt-4">
                <View className="bg-[#F6F6F6] p-2 rounded-full justify-center">
                  <Text className="text-black font-bold">Colours</Text>
                </View>
                <View className="ml-4 bg-[#7A7A7A] px-5 py-1 items-center justify-center">
                  <Text className="text-white text-base font-bold">N/L</Text>
                </View>
              </View>
            )}

            {/* Rest of your UI components... */}
          </View>

          {isOtherUserWishlistFlow && (
            <View className="px-4 py-3 border-t border-gray-200">
              <View className="bg-[#F6F6F6] py-2 px-4 rounded-full self-start">
                <Text className="text-black font-bold">About the receiver</Text>
              </View>
              <TouchableOpacity
                className="mt-3 flex-row items-center justify-between"
                activeOpacity={normalizedWishlistOwnerId ? 0.8 : 1}
                onPress={handleViewWishlistOwner}
                disabled={!normalizedWishlistOwnerId}
              >
                <View className="flex-1 flex-row items-center">
                  <CustomProfileAvatar
                    photo={wishlistOwnerPhotoUri}
                    userName={normalizedWishlistOwnerName}
                    size={56}
                    profileId={normalizedWishlistOwnerId}
                    redirectToProfile={false}
                    extraStyles={{ borderRadius: 9999 }}
                  />
                  <View className="ml-3 flex-1 pr-4">
                    <Text className="font-semibold text-black">
                      {normalizedWishlistOwnerName || 'Receiver'}
                    </Text>
                    <Text className="flex-1 text-gray-500 ml-1 leading-6">
                      This item will be delivered to {wishlistOwnerHandle} as a gift after purchase
                      is completed.
                    </Text>
                  </View>
                </View>
                <Entypo name="chevron-thin-right" size={18} color="#5F5F5F" />
              </TouchableOpacity>
            </View>
          )}
          <View className="px-4 py-2 border-t border-gray-200">
            <View className="bg-[#F6F6F6] p-2 px-3 rounded-full self-start">
              <Text className="text-black font-bold text-xs">About the seller</Text>
            </View>
            <TouchableOpacity
              className="flex-row items-center justify-between mt-2"
              onPress={handleViewSeller}
            >
              <View className="flex-row items-center">
                <Image
                  source={{
                    uri:
                      typeof productData?.product?.shop === 'object' &&
                      productData?.product?.shop?.coverImage
                        ? productData.product.shop.coverImage
                        : 'https://picsum.photos/50',
                  }}
                  className="w-14 h-14 rounded-full"
                />
                <View className="ml-2">
                  <Text className="font-semibold">
                    {typeof productData?.product?.shop === 'object' &&
                    productData?.product?.shop?.name
                      ? productData.product.shop.name
                      : 'Shop name'}
                  </Text>
                  <View className="flex-row items-center">
                    <Text>{averageRating} ★</Text>
                    <Text className="text-gray-500 ml-1">({totalReviewsCount})</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={handleViewSeller} className="flex-row items-center">
                <Text className="text-blue-500">View more</Text>
                <Entypo
                  name="chevron-thin-right"
                  size={18}
                  color="#6e6e6e"
                  style={{ marginLeft: 4 }}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>

          {/* Reviews with Videos */}
          <View className="px-4 py-2 border-t border-gray-200">
            <TouchableOpacity
              onPress={() => setShowReviews(!showReviews)}
              className="flex-row items-center justify-between mb-3"
              activeOpacity={0.7}
            >
              <View className="bg-[#F6F6F6] py-2 px-4 rounded-full">
                <Text className="text-black font-bold">Reviews</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="font-bold text-lg">{averageRating}</Text>
                <AntIcon name="star" size={18} color="#ffc859" style={{ marginLeft: 2 }} />
                <Text className="text-gray-500 ml-1">({totalReviewsCount})</Text>
                <AntIcon
                  name={showReviews ? 'up' : 'down'}
                  size={16}
                  color="#000"
                  style={{ marginLeft: 8 }}
                />
              </View>
            </TouchableOpacity>

            {showReviews &&
              (isReviewsLoading ? (
                <View className="py-4 items-center">
                  <Text className="text-gray-500">Loading reviews...</Text>
                </View>
              ) : allReviews.length === 0 ? (
                <View className="py-4 items-center">
                  <Text className="text-gray-500">No reviews yet</Text>
                </View>
              ) : (
                <FlatList
                  horizontal
                  data={allReviews}
                  keyExtractor={item => item._id}
                  showsHorizontalScrollIndicator={false}
                  onEndReached={() => hasMoreReviews && fetchNextReviews()}
                  onEndReachedThreshold={0.5}
                  renderItem={({ item }) => (
                    <ReviewItem
                      review={item}
                      onPress={postId => {
                        navigation.navigate('FeedDetailView', { postId });
                      }}
                    />
                  )}
                />
              ))}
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

          {/* Tabs and Products Section */}
          <TabsAndProductsSection />

          {/* Cup Size Guide Modal */}
          {isCupMeasurement && (
            <Modal
              isVisible={isSizeGuideModalVisible}
              onBackdropPress={() => setIsSizeGuideModalVisible(false)}
              onSwipeComplete={() => setIsSizeGuideModalVisible(false)}
              swipeDirection={['down']}
              style={{ margin: 0, justifyContent: 'flex-end' }}
            >
              <View className="bg-white rounded-t-3xl pt-4 pb-8 px-6">
                <View className="flex-row items-center mb-6">
                  <TouchableOpacity onPress={() => setIsSizeGuideModalVisible(false)}>
                    <AntIcon name="close" size={24} color="#000" />
                  </TouchableOpacity>
                  <Text className="flex-1 text-center text-base font-semibold">
                    {selectedVariant && getCupInfo(selectedVariant.size)
                      ? `${getCupInfo(selectedVariant.size)!.label} Size guide`
                      : 'Size guide'}
                  </Text>
                  <View style={{ width: 24 }} />
                </View>
                {selectedVariant && getCupInfo(selectedVariant.size) ? (
                  <>
                    <Image
                      source={getCupInfo(selectedVariant.size)!.image}
                      style={{ width: 180, height: 180, alignSelf: 'center' }}
                      resizeMode="contain"
                    />
                    <View className="flex-row justify-center mt-6">
                      <Text className="text-[#E05C2A] font-semibold text-base">Ref: </Text>
                      <Text className="text-black text-base">
                        {getCupInfo(selectedVariant.size)!.ref}
                      </Text>
                    </View>
                  </>
                ) : (
                  <View className="items-center py-8">
                    <Text className="text-gray-500">No size guide available</Text>
                  </View>
                )}
              </View>
            </Modal>
          )}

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

      <SelectUserBottomModal
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        isVisible={isShareUserListVisible}
        setIsVisible={setIsShareUserListVisible}
        setSharePostModal={setShareProductModalVisible}
        SharePostModal={() => (
          <Modal
            isVisible={shareProductModalVisible}
            backdropOpacity={0.1}
            onSwipeComplete={() => setShareProductModalVisible(false)}
            swipeDirection={['down']}
            onBackdropPress={() => setShareProductModalVisible(false)}
            style={styles.shareModal}
          >
            <View style={styles.shareModalContent}>
              <Pressable className="bg-black w-[70%] rounded-lg" onPress={shareProduct}>
                <Text style={styles.shareButtonText}>Share</Text>
              </Pressable>
            </View>
          </Modal>
        )}
      />

      {/* Bottom Buttons */}
      <View
        className="flex-row p-4 border-t border-gray-200 absolute bottom-0 left-0 right-0 bg-white"
        style={{ paddingBottom: safeBottom + 8 }}
      >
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
          <Text className="text-white">{isOtherUserWishlistFlow ? 'Buy & Gift' : 'Order now'}</Text>
        </TouchableOpacity>
      </View>

      {/* Image Viewer Modal */}
      <ImageViewing
        images={variantImages.length > 0 ? variantImages : [{ uri: 'https://picsum.photos/200' }]}
        imageIndex={imageViewerIndex}
        visible={isImageViewerVisible}
        onRequestClose={() => setIsImageViewerVisible(false)}
        swipeToCloseEnabled
        doubleTapToZoomEnabled
      />
    </Screen>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  imageHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  imageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 19,
  },
  headerCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  headerCartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  headerCartIconWrapper: {
    width: 20,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCartCount: {
    position: 'absolute',
    top: 8,
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 14,
    letterSpacing: 1,
  },
  floatingActionColumn: {
    position: 'absolute',
    right: 18,
    bottom: 34,
    zIndex: 10,
    alignItems: 'center',
  },
  floatingActionItem: {
    alignItems: 'center',
  },
  floatingActionItemSpaced: {
    alignItems: 'center',
    marginTop: 14,
  },
  floatingActionButton: {
    width: 38,
    height: 38,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.47)',
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 2,
  },
  floatingActionCount: {
    marginTop: 4,
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.46)',
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 4.5,
  },
  shareModal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  shareModalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
    color: 'white',
  },
});
