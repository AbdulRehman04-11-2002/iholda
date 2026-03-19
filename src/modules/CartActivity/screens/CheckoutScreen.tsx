import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, TextInput } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import AntIcon from 'react-native-vector-icons/AntDesign';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import {
  updateQuantity,
  removeFromCart,
  removeAllFromCart,
  updateLiveQuantity,
  removeFromLiveCart,
  removeAllFromLiveCart,
} from '../../../store/shopping/shoppingslice';
import {
  updateDirectPurchaseQuantity,
  removeDirectPurchaseItem,
  setDirectPurchase,
  setSelectedUserId,
  setDeliveryAddress,
  setPaymentMethod,
  setDeliveryFee,
  applyDiscount,
  setSelectedUser,
  removeDiscount,
  setFriendId,
  setFriendOrderRequestId,
  resetCheckoutEntryFields,
  resetCheckoutState,
} from '../../../store/shopping/checkoutslice';
import type { RootState } from '../../../store/store';
import { StackActions, useNavigation } from '@react-navigation/native';
import { useToggleBookmarkMutation } from '../../../services/bookmarks/bookmarks.mutation';
import {
  usePlaceOrderMutation,
  useToggleFriendOrderStatusMutation,
} from '../../../services/cart/cart.mutation';
import { useQueryClient } from '@tanstack/react-query';
import { cartKeys } from '../../../services/cart/cart.keys';
import MessageModal from '../components/MessageModal';
import StripePaymentModal from '../components/StripePaymentModal';
import PaystackPaymentModal from '../components/PaystackPaymentModal';
import KorapayPaymentModal from '../components/KorapayPaymentModal';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import AppModal from '../../../components/AppModal';
import SuccessOrderModal from '../components/SuccessOrderModal';
import { liveSocketGateway } from '../../moments/live/transport/liveSocketGateway';
import Screen from '../../../components/Screen';
import { useCurrencyDisplay } from '../../../hooks/useCurrencyDisplay';
import { KeyboardAwareScrollView, KeyboardStickyFooter } from '../../../components/keyboard';
import MoneyText from '../../../components/price/MoneyText';
import { currencyApi } from '../../../services/currency/currency.api';
import { productsApi } from '../../../services/products/products.api';

const GIFT_RESTRICTED_PAYMENT_METHODS = ['cod', 'friend_pay'];
const normalizeShopId = (shop: unknown): string | undefined => {
  if (typeof shop === 'string' && shop.length > 0) {
    return shop;
  }

  if (shop && typeof shop === 'object' && '_id' in shop) {
    const shopId = (shop as { _id?: unknown })._id;
    return typeof shopId === 'string' && shopId.length > 0 ? shopId : undefined;
  }

  return undefined;
};

const CheckoutScreen = ({ route }: any) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  // Get state from Redux
  const { items, totalAmount } = useSelector((state: RootState) => state.shoppingSlice);
  const {
    items: sellLiveItems,
    totalAmount: sellLiveTotalAmount,
    context: sellLiveContext,
  } = useSelector((state: RootState) => state.shoppingSlice.live);
  const {
    directPurchaseItems,
    isDirectPurchaseMode,
    selectedUserId,
    selectedUser,
    paymentMethod,
    deliveryFee,
    discount,
    discountCode,
    delivery,
    friendId,
    friendOrderRequestId,
  } = useSelector((state: RootState) => state.checkout);

  // Check if we're coming from product detail with direct purchase
  const directPurchase = route.params?.directPurchase;
  const directProduct = route.params?.product;
  const [checkoutSource, setCheckoutSource] = useState<'default' | 'sellLive'>(
    route.params?.checkoutSource === 'sellLive' ? 'sellLive' : 'default'
  );
  const [liveCheckoutMeta, setLiveCheckoutMeta] = useState<{
    channelName: string | null;
    liveSellerId: string | null;
  }>({
    channelName: route.params?.channelName ?? sellLiveContext.channelName ?? null,
    liveSellerId: route.params?.liveSellerId ?? sellLiveContext.liveSellerId ?? null,
  });
  const [messageModal, showMessageModal] = useState(false);
  const [messageModalNo, setMessageModalNo] = useState(1);
  const [orderNote, setOrderNote] = useState('');
  // State for submitting order
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [discountCodeInput, setDiscountCodeInput] = useState(discountCode);
  const { id: currentUserId, username } = useSelector(userCommonInformationSelector);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const toggleBookmarkMutation = useToggleBookmarkMutation();
  const placeOrderMutation = usePlaceOrderMutation();
  const toggleFriendOrderStatusMutation = useToggleFriendOrderStatusMutation();
  const queryClient = useQueryClient();
  // Payment modal states
  const [stripePaymentModalVisible, setStripePaymentModalVisible] = useState(false);
  const [paystackPaymentModalVisible, setPaystackPaymentModalVisible] = useState(false);
  const [korapayPaymentModalVisible, setKorapayPaymentModalVisible] = useState(false);
  const [paystackInitAmount, setPaystackInitAmount] = useState<number | null>(null);
  const [paystackInitCurrency, setPaystackInitCurrency] = useState('NGN');
  const { convertAmount, formatAmount, getDisplayCurrency } = useCurrencyDisplay();
  const [pendingRemoval, setPendingRemoval] = useState<
    | null
    | { type: 'directPurchase'; index: number }
    | { type: 'cart'; productId: any; variantId: any; source: 'default' | 'sellLive' }
  >(null);

  const isSellLiveCheckout = checkoutSource === 'sellLive';
  const resolvedLiveChannelName = liveCheckoutMeta.channelName ?? sellLiveContext.channelName;
  const resolvedLiveSellerId = liveCheckoutMeta.liveSellerId ?? sellLiveContext.liveSellerId;
  const trimmedOrderNote = orderNote.trim();

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      dispatch(resetCheckoutEntryFields());
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  useEffect(() => {
    if (route.params?.checkoutSource === 'sellLive' || route.params?.checkoutSource === 'default') {
      setCheckoutSource(route.params.checkoutSource);
    }
  }, [route.params?.checkoutSource]);

  useEffect(() => {
    if (
      typeof route.params?.channelName === 'string' ||
      typeof route.params?.liveSellerId === 'string'
    ) {
      setLiveCheckoutMeta(current => ({
        channelName:
          typeof route.params?.channelName === 'string'
            ? route.params.channelName
            : current.channelName,
        liveSellerId:
          typeof route.params?.liveSellerId === 'string'
            ? route.params.liveSellerId
            : current.liveSellerId,
      }));
    }
  }, [route.params?.channelName, route.params?.liveSellerId]);
  // Initialize direct purchase from route params if needed
  useEffect(() => {
    if (directPurchase && directProduct && directPurchaseItems.length === 0) {
      dispatch(setDirectPurchase(directProduct));
    }
  }, [directPurchase, directProduct, directPurchaseItems.length, dispatch]);

  const resolveImageUri = (value?: string) => {
    if (!value) return getImageLink();
    if (/^https?:\/\//i.test(value)) return value;
    return getImageLink(value);
  };

  // Determine which items to show
  const cartItems = items.filter(item => item.selected);
  const selectedSellLiveItems = sellLiveItems.filter(item => item.selected);
  const selectedCartItems = isSellLiveCheckout ? selectedSellLiveItems : cartItems;
  const activeCartSourceItems = isSellLiveCheckout ? sellLiveItems : items;
  const useDirectPurchaseMode = isDirectPurchaseMode && directPurchaseItems.length > 0;
  const productsToShow = useDirectPurchaseMode ? directPurchaseItems : selectedCartItems;

  const getNormalizedStock = (item: any) =>
    typeof item?.stock === 'number' && Number.isFinite(item.stock) ? item.stock : undefined;

  const isItemUnavailable = (item: any) => {
    const stock = getNormalizedStock(item);
    if (item?.inStock === false) return true;
    if (stock !== undefined && stock <= 0) return true;
    if (stock !== undefined && item?.quantity > stock) return true;
    if (!item?.quantity || item.quantity <= 0) return true;
    return false;
  };

  const unavailableItems = productsToShow.filter(isItemUnavailable);
  // Calculate subtotal
  const subtotal = useDirectPurchaseMode
    ? directPurchaseItems.reduce((total, item) => total + item.price * item.quantity, 0)
    : isSellLiveCheckout
    ? sellLiveTotalAmount
    : totalAmount;

  // Calculate totals in USD(base) and converted display currency
  const finalTotalUsd = subtotal + deliveryFee - discount;
  const finalTotalConverted = convertAmount(finalTotalUsd, 'USD');
  const primaryPaymentCurrency = getDisplayCurrency('USD');
  const paymentMethodLabels: Record<string, string> = {
    cod: 'Cash on Delivery',
    friend_pay: 'Friend Pay',
    paystack: 'Paystack',
    korapay: 'Korapay',
    stripe: 'Stripe',
    apple_pay: 'Apple Pay',
  };
  const paymentMethodLabel = paymentMethod
    ? paymentMethodLabels[paymentMethod] || paymentMethod
    : 'Not selected';

  // Effect to get user ID from route params
  useEffect(() => {
    if (route.params?.selectedUserId) {
      dispatch(setSelectedUserId(route.params.selectedUserId));
    }
  }, [route.params?.selectedUserId]);

  useEffect(() => {
    if (route.params?.selectedUser) {
      dispatch(setSelectedUser(route.params.selectedUser));
    }
  }, [route.params?.selectedUser]);

  useEffect(() => {
    if (route.params?.friendId) {
      dispatch(setFriendId(route.params.friendId));
    }
  }, [route.params?.friendId]);

  useEffect(() => {
    if (route.params?.friendOrderId) {
      dispatch(setFriendOrderRequestId(route.params.friendOrderId));
    }
  }, [dispatch, route.params?.friendOrderId]);

  useEffect(() => {
    return () => {
      dispatch(setFriendOrderRequestId(null));
    };
  }, [dispatch]);

  // Effect to get delivery address from route params
  useEffect(() => {
    if (route.params?.deliveryAddress) {
      dispatch(setDeliveryAddress(route.params.deliveryAddress));
    }
  }, [route.params?.deliveryAddress]);

  const selectedUserName =
    typeof selectedUser?.userName === 'string'
      ? selectedUser.userName
      : typeof selectedUser?.username === 'string'
      ? selectedUser.username
      : '';
  const trimmedSelectedUserName = selectedUserName.trim();
  const normalizedSelectedUserName = selectedUserName.replace(/^@/, '').trim();
  const isFromFriendOrder = Boolean(route.params?.friendOrderId);
  const selectedUserDisplayName = trimmedSelectedUserName || 'Not selected';
  const deliveryAddressDisplay =
    delivery.deliveryAddress ||
    (isFromFriendOrder && normalizedSelectedUserName
      ? `@${normalizedSelectedUserName}`
      : 'Not selected');
  const isDeliveringToAnotherUser =
    Boolean(selectedUserId) &&
    Boolean(currentUserId) &&
    selectedUserId !== currentUserId &&
    normalizedSelectedUserName.length > 0 &&
    normalizedSelectedUserName !== 'Me';

  // If delivering to someone else, auto-fill the delivery address as "@<receiver username>"
  useEffect(() => {
    if (!isDeliveringToAnotherUser) {
      if (!isFromFriendOrder && delivery.deliveryAddress?.startsWith('@')) {
        dispatch(setDeliveryAddress(''));
      }
      return;
    }

    const recipientTag = `@${normalizedSelectedUserName}`;

    if (delivery.deliveryAddress !== recipientTag) {
      dispatch(setDeliveryAddress(recipientTag));
    }
  }, [
    dispatch,
    delivery.deliveryAddress,
    isDeliveringToAnotherUser,
    normalizedSelectedUserName,
    isFromFriendOrder,
  ]);

  // Effect to get payment method from route params
  useEffect(() => {
    if (route.params?.paymentMethod) {
      dispatch(setPaymentMethod(route.params.paymentMethod));
    }
  }, [route.params?.paymentMethod]);

  useEffect(() => {
    if (!isDeliveringToAnotherUser || !GIFT_RESTRICTED_PAYMENT_METHODS.includes(paymentMethod)) {
      return;
    }

    dispatch(setPaymentMethod(''));
  }, [dispatch, isDeliveringToAnotherUser, paymentMethod]);

  // Handle quantity updates for direct purchase items
  const handleDirectQuantityUpdate = (index, action) => {
    if (action === 'increase') {
      const currentQuantity = directPurchaseItems[index].quantity;
      const currentStock = directPurchaseItems[index].stock;
      if (typeof currentStock === 'number') {
        if (currentStock <= 0) {
          toast.error('This item is out of stock');
          return;
        }
        if (currentQuantity >= currentStock) {
          toast.error(`Only ${currentStock} item left in stock`);
          return;
        }
      }
      dispatch(updateDirectPurchaseQuantity({ index, quantity: currentQuantity + 1 }));
    } else if (action === 'decrease') {
      const currentQuantity = directPurchaseItems[index].quantity;

      if (currentQuantity > 1) {
        dispatch(updateDirectPurchaseQuantity({ index, quantity: currentQuantity - 1 }));
      } else {
        setPendingRemoval({ type: 'directPurchase', index });
      }
    }
  };

  const removeItemAfterSavingForLater = (item: any, index: number) => {
    if (useDirectPurchaseMode) {
      dispatch(removeDirectPurchaseItem(index));
      if (directPurchaseItems.length <= 1) {
        navigation.goBack();
      }
      return;
    }

    dispatch(
      isSellLiveCheckout
        ? removeFromLiveCart({
            productId: item._id,
            variantId: item.variantId,
          })
        : removeFromCart({
            productId: item._id,
            variantId: item.variantId,
          })
    );

    if (selectedCartItems.length <= 1) {
      navigation.goBack();
    }
  };

  const didSaveForLaterSucceed = (response: any) => {
    if (
      !(response?.status === true || response?.success === true || response?.statusCode === 200)
    ) {
      return false;
    }

    const message =
      typeof response?.message === 'string'
        ? response.message
        : typeof response?.msg === 'string'
        ? response.msg
        : '';

    return !/(remove|removed|unbookmark|unsave)/i.test(message);
  };

  const handleBookmark = async (item: any, index: number) => {
    if (!item?._id || !item?.variantId) {
      toast.error('Unable to save this item for later');
      return;
    }

    try {
      const response: any = await toggleBookmarkMutation.mutateAsync({
        entity: item.variantId,
        entityType: 'product',
      });

      if (didSaveForLaterSucceed(response)) {
        removeItemAfterSavingForLater(item, index);
        toast.success('Item saved for later');
      } else if (
        response?.status === true ||
        response?.success === true ||
        response?.statusCode === 200
      ) {
        toast.error('This item was already saved for later. Tap again to re-save it.');
      } else {
        toast.error(
          typeof response?.message === 'string' && response.message.trim().length
            ? response.message
            : typeof response?.msg === 'string' && response.msg.trim().length
            ? response.msg
            : 'Failed to save item for later'
        );
      }
    } catch (error) {
      console.error('Error saving bookmark:', error);
      toast.error(getApiErrorMessage(error));
    }
  };

  // Handle quantity updates for cart items
  const handleCartQuantityUpdate = (productId, variantId, action) => {
    const item = activeCartSourceItems.find(
      item => item._id === productId && item.variantId === variantId
    );

    if (item) {
      if (action === 'decrease' && item.quantity <= 1) {
        setPendingRemoval({
          type: 'cart',
          productId,
          variantId,
          source: isSellLiveCheckout ? 'sellLive' : 'default',
        });
      } else {
        if (
          action === 'increase' &&
          typeof item.stock === 'number' &&
          (item.stock <= 0 || item.quantity >= item.stock)
        ) {
          if (item.stock <= 0) {
            toast.error('This item is out of stock');
            return;
          }
          toast.error(`Only ${item.stock} item left in stock`);
          return;
        }
        const newQuantity =
          action === 'increase' ? item.quantity + 1 : Math.max(1, item.quantity - 1);

        if (isSellLiveCheckout) {
          dispatch(updateLiveQuantity({ productId, variantId, quantity: newQuantity }));
        } else {
          dispatch(updateQuantity({ productId, variantId, quantity: newQuantity }));
        }
      }
    }
  };

  const handleDiscountAction = () => {
    if (discount > 0) {
      // If discount is applied, remove it
      dispatch(removeDiscount());
      setDiscountCodeInput('');
    } else {
      // If no discount, apply it
      if (discountCodeInput.trim() !== '') {
        // Here you would typically validate the discount code with an API
        // For demo purposes, just apply a fixed discount
        dispatch(applyDiscount({ code: discountCodeInput, amount: 10 }));
      }
    }
  };

  const resolveShopIdForOrderItem = async (item: (typeof productsToShow)[number]) => {
    const existingShopId = normalizeShopId(item.shopId);
    if (existingShopId) {
      return existingShopId;
    }

    if (!item?._id) {
      return undefined;
    }

    try {
      const response: any = await productsApi.getProductDetail(item._id);
      return normalizeShopId(response?.data?.product?.shop ?? response?.product?.shop);
    } catch (error) {
      console.error('Failed to resolve shopId for cart item:', item?._id, error);
      return undefined;
    }
  };

  // Function to prepare order items format for API
  const prepareOrderItems = async () => {
    return Promise.all(
      productsToShow.map(async item => ({
        itemId: item.variantId,
        name: item.name,
        shopId: await resolveShopIdForOrderItem(item),
        quantity: String(item.quantity),
        photo: item.image ?? undefined,
      }))
    );
  };

  // Handle placing order after payment success
  const handlePlaceOrder = async (paymentReference?: string | null) => {
    if (unavailableItems.length > 0) {
      const unavailableNames = unavailableItems
        .map(item => item.name)
        .filter(Boolean)
        .slice(0, 2)
        .join(', ');
      toast.error(
        unavailableNames
          ? `${unavailableNames} ${unavailableItems.length > 1 ? 'are' : 'is'} out of stock`
          : 'Some items are out of stock'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const orderItems = await prepareOrderItems();
      const firstItemMissingShop = orderItems.find(item => !item.shopId);

      if (firstItemMissingShop) {
        toast.error(
          `Unable to place order for ${
            firstItemMissingShop.name || 'this item'
          }. Please remove it and add it again.`
        );
        return;
      }

      const orderRequest = {
        items: orderItems,
        paymentMethod: paymentMethod,
        deliveryAddress: delivery.deliveryAddress,
        deliveredTo: selectedUserId,
        ...(trimmedOrderNote ? { note: trimmedOrderNote } : {}),
        // ...(paymentReference ? { paymentReference } : {}),
        ...(paymentMethod === 'friend_pay' ? { friendId: friendId } : {}),
        ...(productsToShow[0]?.isWishlist ? { isWishlist: true } : {}),
        totalAmount: finalTotalConverted,
      };

      if (isSellLiveCheckout) {
        if (!resolvedLiveChannelName) {
          toast.error(
            'Live channel is unavailable. Please return to the live stream and try again.'
          );
          return;
        }
        if (!resolvedLiveSellerId) {
          toast.error(
            'Live seller is unavailable. Please return to the live stream and try again.'
          );
          return;
        }

        orderItems.forEach((item, index) => {
          const sourceItem = productsToShow[index];
          liveSocketGateway.emitPlaceOrder({
            channel: resolvedLiveChannelName,
            menuId: sourceItem.variantId,
            liveSeller: resolvedLiveSellerId,
            shopId: item.shopId,
            quantity: sourceItem.quantity,
            paymentMethod,
            deliveryAddress: delivery.deliveryAddress,
            deliveredTo: selectedUserId,
            ...(trimmedOrderNote ? { note: trimmedOrderNote } : {}),
            // ...(paymentReference ? { paymentReference } : {}),
            totalAmount: convertAmount(
              Number(sourceItem.price) * Number(sourceItem.quantity),
              'USD'
            ),
          });
        });
      } else {
        const response: any = await placeOrderMutation.mutateAsync(orderRequest);

        const ok =
          response?.status === true ||
          response?.success === true ||
          response?.statusCode === 200 ||
          response?.status === 200;

        if (ok) {
          if (friendOrderRequestId) {
            try {
              const toggleResponse: any = await toggleFriendOrderStatusMutation.mutateAsync({
                orderId: friendOrderRequestId,
                status: 'accepted',
              });
              const toggleSuccess =
                toggleResponse?.status === true ||
                toggleResponse?.success === true ||
                toggleResponse?.statusCode === 200 ||
                toggleResponse?.status === 200;

              if (!toggleSuccess) {
                toast.error(
                  toggleResponse?.message ||
                    'Order placed, but friend request status was not updated'
                );
              } else {
                void queryClient.invalidateQueries({ queryKey: cartKeys.friendOrders() });
              }
            } catch (toggleError) {
              console.error('Error updating friend request status:', toggleError);
              toast.error('Order placed, but friend request status was not updated');
            }
          }

          // Order was successful: clear purchased data before redirecting home.
          dispatch(removeAllFromCart());
          dispatch(resetCheckoutState());
          setSuccessModalVisible(true);
        }
      }

      if (isSellLiveCheckout) {
        if (!useDirectPurchaseMode) {
          dispatch(removeAllFromLiveCart());
        }
        dispatch(resetCheckoutState());
        setSuccessModalVisible(true);
      }
    } catch (error: any) {
      console.error('Order error:', error);
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetToFeedRoot = () => {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'BottomTabs',
          params: {
            screen: 'FeedStack',
            params: { screen: 'Feed' },
          },
        },
      ],
    });
  };

  const findPreviousRouteIndex = (
    routes: Array<{ name?: string; state?: any }>,
    fromIndex: number,
    predicate: (route: { name?: string; state?: any }) => boolean
  ) => {
    for (let index = fromIndex - 1; index >= 0; index -= 1) {
      if (predicate(routes[index])) return index;
    }

    return -1;
  };

  const routeContainsUnifiedLive = (route?: { name?: string; state?: any }) => {
    if (!route) return false;
    if (route.name === 'UnifiedLiveScreen') return true;

    let nestedState = route.state;
    while (nestedState && Array.isArray(nestedState.routes) && nestedState.routes.length > 0) {
      const nestedIndex =
        typeof nestedState.index === 'number' ? nestedState.index : nestedState.routes.length - 1;
      const nestedRoute = nestedState.routes[nestedIndex];
      if (!nestedRoute) return false;
      if (nestedRoute.name === 'UnifiedLiveScreen') return true;
      nestedState = nestedRoute.state;
    }

    return false;
  };

  const handleSuccessClose = () => {
    setSuccessModalVisible(false);
    if (!isSellLiveCheckout) {
      resetToFeedRoot();
      return;
    }

    try {
      const state = navigation.getState?.();
      const routes = Array.isArray(state?.routes) ? state.routes : [];
      const activeIndex =
        typeof state?.index === 'number'
          ? Math.min(Math.max(state.index, 0), Math.max(routes.length - 1, 0))
          : routes.length - 1;

      if (!routes.length || activeIndex <= 0) {
        resetToFeedRoot();
        return;
      }

      const unifiedLiveIndex = findPreviousRouteIndex(
        routes,
        activeIndex,
        route => route?.name === 'UnifiedLiveScreen'
      );
      if (unifiedLiveIndex >= 0) {
        navigation.dispatch(StackActions.pop(activeIndex - unifiedLiveIndex));
        return;
      }

      const momentsStackLiveIndex = findPreviousRouteIndex(
        routes,
        activeIndex,
        route => route?.name === 'MomentsStackNav' && routeContainsUnifiedLive(route)
      );
      if (momentsStackLiveIndex >= 0) {
        navigation.dispatch(StackActions.pop(activeIndex - momentsStackLiveIndex));
        return;
      }

      const bottomTabsIndex = findPreviousRouteIndex(
        routes,
        activeIndex,
        route => route?.name === 'BottomTabs'
      );
      if (bottomTabsIndex >= 0) {
        navigation.dispatch(StackActions.pop(activeIndex - bottomTabsIndex));
        return;
      }

      resetToFeedRoot();
    } catch (error) {
      console.error('Failed to return to live context after checkout success:', error);
      resetToFeedRoot();
    }
  };

  // Handle Order Now button press
  const handleOrderNow = async () => {
    if (!selectedUserId) {
      toast.error('Please select who to deliver to');
      return;
    }

    if (!delivery.deliveryAddress) {
      toast.error('Please add a delivery address');
      return;
    }

    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    if (isDeliveringToAnotherUser && GIFT_RESTRICTED_PAYMENT_METHODS.includes(paymentMethod)) {
      toast.error('Gift orders must be paid online');
      return;
    }

    if (unavailableItems.length > 0) {
      toast.error('Some items are out of stock. Please update your cart first.');
      return;
    }

    if (paymentMethod === 'friend_pay' && messageModalNo < 2) {
      showMessageModal(true);
      setMessageModalNo(1);
      return;
    }

    // If Stripe or Apple Pay is selected, show Stripe payment modal
    if (paymentMethod === 'stripe' || paymentMethod === 'apple_pay') {
      setStripePaymentModalVisible(true);
      return;
    }

    // If Paystack is selected, show payment modal
    if (paymentMethod === 'paystack') {
      try {
        setIsSubmitting(true);
        const userCurrency = (primaryPaymentCurrency || 'USD').toUpperCase();
        const amountInUserCurrency = finalTotalConverted;
        let ngnAmount = amountInUserCurrency;

        if (userCurrency !== 'NGN') {
          const conversionResponse = await currencyApi.convert({
            amount: amountInUserCurrency,
            from: userCurrency,
            to: 'NGN',
          });
          ngnAmount = Number(conversionResponse?.data?.convertedAmount);
        }

        if (!Number.isFinite(ngnAmount) || ngnAmount <= 0) {
          toast.error('Unable to convert payment amount to NGN. Please try again.');
          return;
        }

        setPaystackInitAmount(ngnAmount);
        setPaystackInitCurrency('NGN');
      } catch (error) {
        toast.error(getApiErrorMessage(error));
        return;
      } finally {
        setIsSubmitting(false);
      }
      setPaystackPaymentModalVisible(true);
      return;
    }

    // If Korapay is selected, show payment modal
    if (paymentMethod === 'korapay') {
      setKorapayPaymentModalVisible(true);
      return;
    }

    // For other payment methods, place order directly
    await handlePlaceOrder();
  };

  const messageModalClose = () => {
    showMessageModal(false);
  };

  const renderProduct = (item, index) => (
    <View
      key={`${item._id || index}-${item.variantId || index}`}
      className="flex-row items-center p-3 border-b border-gray-200 bg-[#F4F4F4] mb-3 rounded-2xl"
    >
      {/* Product Image */}
      <Image source={{ uri: resolveImageUri(item.image) }} className="w-20 h-20 rounded-lg mr-4" />

      {/* Product Info */}
      <View className="flex-1">
        <View className="flex-row justify-between items-start">
          <Text className="font-semibold">{item.name}</Text>
        </View>
        <Text className="text-xs text-gray-500">
          Price:{' '}
          <MoneyText
            amount={item.price * item.quantity}
            sourceCurrency="USD"
            className="text-xs text-gray-500"
          />
        </Text>
        <Text className="text-gray-500 text-xs">Size: {item.size}</Text>
        <Text
          className={`text-xs mt-4 ${isItemUnavailable(item) ? 'text-red-500' : 'text-green-400'}`}
        >
          {isItemUnavailable(item) ? 'Out of stock' : 'Still in stock'}
        </Text>
        {/* Quantity controls */}
        <View className="flex-row justify-between items-center mt-1">
          <TouchableOpacity
            onPress={() => handleBookmark(item, index)}
            className="p-1 px-2 rounded-full border-[1px] border-black self-start bg-white"
          >
            <View>
              <Text className="text-[black] text-xs ">Save for later</Text>
            </View>
          </TouchableOpacity>

          <View className="flex-row items-center ">
            <TouchableOpacity
              onPress={() =>
                useDirectPurchaseMode
                  ? handleDirectQuantityUpdate(index, 'decrease')
                  : handleCartQuantityUpdate(item._id, item.variantId, 'decrease')
              }
              className={`p-[3px] px-[4px] ${
                item.quantity > 1 ? 'bg-[#333333]' : 'bg-red-500'
              } rounded-full`}
            >
              {item.quantity > 1 ? (
                <FontAwesomeIcon name="minus" size={16} color={'white'} />
              ) : (
                <AntIcon name="close" size={16} color={'white'} />
              )}
            </TouchableOpacity>
            <Text className="px-2">{item.quantity}</Text>
            <TouchableOpacity
              onPress={() =>
                useDirectPurchaseMode
                  ? handleDirectQuantityUpdate(index, 'increase')
                  : handleCartQuantityUpdate(item._id, item.variantId, 'increase')
              }
              className="p-[3px] px-[5px] bg-[#333333] rounded-full"
            >
              <FontAwesomeIcon name="plus" size={16} color={'white'} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <SuccessOrderModal
          visible={successModalVisible}
          onClose={handleSuccessClose}
          user={{ user: { userName: username } }}
        />
        <MessageModal
          visible={messageModal}
          onClose={messageModalClose}
          setMessageModalNo={setMessageModalNo}
          message={orderNote}
          setMessage={setOrderNote}
        />
        <AppModal
          visible={pendingRemoval !== null}
          setVisible={value => {
            if (!value) setPendingRemoval(null);
          }}
          btn1Txt="Cancel"
          btn2Txt="Remove"
          text="Do you want to remove this item?"
          onPressBtn1={() => setPendingRemoval(null)}
          onPressBtn2={() => {
            if (!pendingRemoval) return;
            if (pendingRemoval.type === 'directPurchase') {
              dispatch(removeDirectPurchaseItem(pendingRemoval.index));
              toast.success('Item removed');
              if (directPurchaseItems.length <= 1) {
                navigation.goBack();
              }
            } else {
              dispatch(
                pendingRemoval.source === 'sellLive'
                  ? removeFromLiveCart({
                      productId: pendingRemoval.productId,
                      variantId: pendingRemoval.variantId,
                    })
                  : removeFromCart({
                      productId: pendingRemoval.productId,
                      variantId: pendingRemoval.variantId,
                    })
              );
              toast.success('Item removed');
              if (selectedCartItems.length <= 1) {
                navigation.goBack();
              }
            }
            setPendingRemoval(null);
          }}
        />
        <StripePaymentModal
          visible={stripePaymentModalVisible}
          onClose={() => setStripePaymentModalVisible(false)}
          onSuccess={handlePlaceOrder}
          amount={finalTotalConverted}
          currency={primaryPaymentCurrency}
          paymentMethod={paymentMethod === 'apple_pay' ? 'apple_pay' : 'stripe'}
          fallbackAmount={finalTotalUsd}
          fallbackCurrency="USD"
        />
        <PaystackPaymentModal
          visible={paystackPaymentModalVisible}
          onClose={() => setPaystackPaymentModalVisible(false)}
          onSuccess={handlePlaceOrder}
          amount={paystackInitAmount ?? finalTotalConverted}
          currency={paystackInitCurrency}
          fallbackAmount={finalTotalUsd}
          fallbackCurrency="USD"
        />
        <KorapayPaymentModal
          visible={korapayPaymentModalVisible}
          onClose={() => setKorapayPaymentModalVisible(false)}
          onSuccess={handlePlaceOrder}
          amount={finalTotalConverted}
          currency="ngn"
        />
        {/* Header */}
        <View className="flex-row items-center p-4 border-b border-gray-200">
          {/* Left side - Back with icon */}
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => navigation.goBack()} className="flex-row items-center">
              <Icon name="chevron-left" size={24} color="#000" />
              <Text className="ml-1">Back</Text>
            </TouchableOpacity>
          </View>

          {/* Center - Checkout title */}
          <View className="flex-1 flex-row justify-center">
            <Text className="text-xl font-bold">Checkout</Text>
          </View>

          {/* Right side - Empty view for balance */}
          <View style={{ width: 60 }}></View>
        </View>

        <KeyboardAwareScrollView className="flex-1">
          {/* Products */}
          <View className="p-4">
            {productsToShow.length > 0 ? (
              productsToShow.map((item, index) => renderProduct(item, index))
            ) : (
              <View className="p-8 items-center">
                <Text className="text-lg text-gray-500">No items to checkout</Text>
              </View>
            )}
          </View>

          {/* Only show the rest if we have products */}
          {productsToShow.length > 0 && (
            <>
              <View className="p-4 border-t border-gray-200">
                <Text className="font-semibold mb-3">Delivery method:</Text>
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <Text className="ml-2">Standard Delivery (1-3 days)</Text>
                  </View>
                  <RadioButton
                    selected={deliveryFee === 0}
                    onSelect={() => dispatch(setDeliveryFee(0))}
                  />
                </View>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Text className="ml-2">Express Delivery (Same day)</Text>
                  </View>
                  <RadioButton
                    selected={deliveryFee === 1000}
                    onSelect={() => dispatch(setDeliveryFee(1000))}
                  />
                </View>
              </View>
              {/* Delivery Address */}
              <TouchableOpacity
                onPress={() => navigation.navigate('DeliverySelectScreen')}
                className="p-4 border-t border-gray-200"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="font-semibold">Delivery to:</Text>
                  <View className="flex-row items-center">
                    <Text className="text-blue-500">Select</Text>
                    <Icon name="chevron-right" size={20} className="mt-[1px]" />
                  </View>
                </View>
                <Text className="text-gray-600">{selectedUserDisplayName}</Text>
              </TouchableOpacity>

              {/* Delivery method options */}
              <TouchableOpacity
                onPress={() => {
                  if (!isDeliveringToAnotherUser) navigation.navigate('DeliveryAddressScreen');
                }}
                disabled={isDeliveringToAnotherUser}
                className="p-4 border-t border-gray-200"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="font-semibold">Delivery Address</Text>
                  <View className="flex-row items-center">
                    <Text className="text-blue-500">
                      {isDeliveringToAnotherUser ? 'Auto' : 'Select'}
                    </Text>
                    <Icon name="chevron-right" size={20} className="mt-[1px]" />
                  </View>
                </View>
                <Text className="text-gray-600">{deliveryAddressDisplay}</Text>
              </TouchableOpacity>

              {/* Payment Method */}
              <TouchableOpacity
                onPress={() => navigation.navigate('PaymentSelectScreen')}
                className="p-4 border-t border-gray-200"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="font-semibold">Payment method</Text>
                  <View className="flex-row items-center">
                    <Text className="text-blue-500">Select</Text>
                    <Icon name="chevron-right" size={20} className="mt-[1px]" />
                  </View>
                </View>
                <Text className="text-gray-600">{paymentMethodLabel}</Text>
              </TouchableOpacity>

              {/* Discount Code */}
              <View className="p-4 border-t border-gray-200">
                <View className="flex-row justify-between">
                  <TextInput
                    className="border border-gray-300 rounded-lg p-3 bg-gray-300 px-8 w-max"
                    placeholderTextColor={'black'}
                    placeholder="Discount code"
                    value={discountCodeInput}
                    onChangeText={setDiscountCodeInput}
                    editable={discount === 0}
                  />
                  <TouchableOpacity
                    onPress={handleDiscountAction}
                    className={`${
                      discount > 0 ? 'bg-red-500' : 'bg-gray-600'
                    } rounded-lg justify-center items-center px-4`}
                  >
                    <Text className="text-white px-2"> {discount > 0 ? 'Remove' : 'Apply'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Order Summary */}
              <View className="p-4 border-t border-gray-200">
                {unavailableItems.length > 0 && (
                  <View className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3">
                    <Text className="text-red-600 text-sm">
                      Some items in this order are out of stock. Remove or update them to continue.
                    </Text>
                  </View>
                )}
                <Text className="font-semibold mb-3">Order Summary:</Text>
                <View className="flex-row justify-between mb-2">
                  <Text className="text-gray-600">Subtotal</Text>
                  <MoneyText amount={subtotal} sourceCurrency="USD" />
                </View>
                <View className="flex-row justify-between mb-2">
                  <Text className="text-gray-600">Delivery fee</Text>
                  <MoneyText amount={deliveryFee} sourceCurrency="USD" />
                </View>
                {discount > 0 && (
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-gray-600">Discount</Text>
                    <MoneyText amount={-discount} sourceCurrency="USD" className="text-green-600" />
                  </View>
                )}
                <View className="flex-row justify-between mt-2 pt-2 border-t border-gray-200">
                  <Text className="font-bold">Total</Text>
                  <MoneyText
                    amount={finalTotalUsd}
                    sourceCurrency="USD"
                    className="font-bold text-lg"
                  />
                </View>
              </View>
            </>
          )}
        </KeyboardAwareScrollView>

        {/* Order Button */}
        {productsToShow.length > 0 && (
          <KeyboardStickyFooter>
            <View className="p-4 border-t border-gray-200 bg-white">
              <TouchableOpacity
                onPress={handleOrderNow}
                className="bg-red-500 p-4 rounded-full"
                disabled={isSubmitting || unavailableItems.length > 0}
                style={{ opacity: isSubmitting || unavailableItems.length > 0 ? 0.7 : 1 }}
              >
                <Text className="text-white text-center font-bold">
                  {isSubmitting ? 'Processing...' : 'Order now'}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardStickyFooter>
        )}
      </View>
    </Screen>
  );
};

// Simple RadioButton component
const RadioButton = ({ selected, onSelect }: { selected: boolean; onSelect: () => void }) => (
  <TouchableOpacity onPress={onSelect}>
    <View className={`w-5 h-5 rounded-full border-2 border-gray-400 justify-center items-center`}>
      {selected && <View className="w-3 h-3 rounded-full bg-black" />}
    </View>
  </TouchableOpacity>
);

export default CheckoutScreen;
