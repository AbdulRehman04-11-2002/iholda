import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import socketService from '../../../services/client/Socket';
import { addMessage, resetUnreadMessages } from '../../../store/chat/chatSlice';
import dayjs from 'dayjs';
import { progressState } from '../../../store/chat/chatProgressSlice';
import { addToCart } from '../../../store/shopping/shoppingslice';
import CircularProgress from 'react-native-circular-progress-indicator';
import { toast } from 'sonner-native';
import type { RootState } from '../../../store/store';
import type { ReelChatUserSummary, ReelMessage } from '../../../types/ChatTypes';
import ChatEmptyState from './ChatEmptyState';
import VoiceNoteMessage from './VoiceNoteMessage';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';
import MoneyText from '../../../components/price/MoneyText';
import GiftOrderChat from '../../../../assets/svg/GiftOrderChat.svg';
import WishOrderChat from '../../../../assets/svg/WishOrderChat.svg';
import FriendPayChat from '../../../../assets/svg/FriendPayChat.svg';
import PaymentDeclinedChat from '../../../../assets/svg/PaymentDeclinedChat.svg';

type Props = {
  reelId?: string;
  userName?: string;
  isActive?: boolean;
  contentMinHeight?: number;
  scrollEnabled?: boolean;
  onInnerScrollStateChange?: (atTop: boolean) => void;
  onRequestExpandHeader?: () => void;
};

const formatMessageTime = (message: ReelMessage) => {
  const timestamp = message?.post?.updatedAt ?? message?.createdAt;
  if (timestamp && dayjs(timestamp).isValid()) {
    return dayjs(timestamp).format('HH:mm');
  }
  return '00:00';
};

const TOP_THRESHOLD = 2;
const PULL_THRESHOLD = -8;

const Chat = React.memo(
  ({
    reelId,
    userName,
    isActive = true,
    contentMinHeight,
    scrollEnabled = true,
    onInnerScrollStateChange,
    onRequestExpandHeader,
  }: Props) => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { messages, isLoading } = useSelector((state: RootState) => state.chat);
    const selectedUserData = useSelector(
      (state: RootState) => state.ui.selectedUserData as ReelChatUserSummary | null
    );
    const loggedInUserData = useSelector(selectUser);
    const reversedMessages = useMemo(() => messages.data.slice().reverse(), [messages.data]);
    const [activeVoiceNoteId, setActiveVoiceNoteId] = useState<string | null>(null);
    const chatProgress = useSelector((state: any) => state.chatProgress);
    const dragStartOffsetRef = useRef(0);

    const resolveImageValue = useCallback((imageField: any): string | undefined => {
      if (!imageField) return undefined;
      if (typeof imageField === 'string') return imageField;
      if (Array.isArray(imageField) && imageField.length > 0) {
        const first = imageField[0];
        if (typeof first === 'string') return first;
        if (first && typeof first === 'object' && typeof first.mediaId === 'string')
          return first.mediaId;
      }
      if (typeof imageField === 'object' && typeof imageField.mediaId === 'string')
        return imageField.mediaId;
      return undefined;
    }, []);

    const resolveProductImage = useCallback(
      (product: any) => {
        const imageCandidate =
          resolveImageValue(product?.image) ??
          resolveImageValue(product?.images) ??
          resolveImageValue(product?.variants?.[0]?.image) ??
          resolveImageValue(product?.media);

        if (!imageCandidate) return 'https://picsum.photos/200';
        return imageCandidate;
      },
      [resolveImageValue]
    );

    const handleViewProduct = useCallback(
      (product: any) => {
        const productId = product?._id;
        if (!productId) {
          toast.error('Unable to open this product');
          return;
        }
        navigation.navigate('ProductDetailScreen', { item: product, itemId: productId });
      },
      [navigation]
    );

    const handleAddToCartProduct = useCallback(
      (product: any) => {
        const productId = product?._id;
        const variant = product?.variants?.[0];
        if (!variant) {
          if (productId) {
            navigation.navigate('ProductDetailScreen', { item: product, itemId: productId });
            return;
          }
          toast.error('Unable to add this product to cart');
          return;
        }

        dispatch(
          addToCart({
            product,
            variant,
            quantity: 1,
          })
        );
        toast.success('Item added to cart');
      },
      [dispatch, navigation]
    );

    // Use useMemo to prevent unnecessary recalculations
    const isUploading = useMemo(
      () =>
        chatProgress.some(
          (progress: progressState) =>
            !progress.isCompleted && progress.userId === selectedUserData?._id
        ),
      [chatProgress, selectedUserData?._id]
    );

    // Use useMemo for filtered progress items
    const activeProgress = useMemo(
      () =>
        chatProgress.filter(
          (p: progressState) => !p.isCompleted && p.userId === selectedUserData?._id
        ),
      [chatProgress, selectedUserData?._id]
    );

    const handleNewMessage = useCallback(
      (newMessage: ReelMessage) => {
        dispatch(addMessage(newMessage));
        if (reelId) dispatch(resetUnreadMessages(reelId));
      },
      [dispatch, reelId]
    );

    useEffect(() => {
      if (!isActive) {
        return;
      }

      if (reelId) {
        dispatch(resetUnreadMessages(reelId));
      }
      socketService.emit(SOCKET_EVENTS.NEW_REEL, {
        loggedInUserId: loggedInUserData?._id,
        userId: selectedUserData?._id,
      });
      socketService.on(socketEvent.newReelForThread(reelId), handleNewMessage);
      return () => {
        socketService.removeListener(socketEvent.newReelForThread(reelId), handleNewMessage);
      };
    }, [
      dispatch,
      handleNewMessage,
      isActive,
      loggedInUserData?._id,
      reelId,
      selectedUserData?._id,
    ]);

    useEffect(() => {
      if (!isActive) {
        return;
      }

      emitMessageStatusUpdate();
    }, [emitMessageStatusUpdate, isActive]);

    const emitMessageStatusUpdate = useCallback(() => {
      socketService.emit(SOCKET_EVENTS.NEW_REEL, {
        loggedInUserId: loggedInUserData?._id,
        userId: selectedUserData?._id,
      });
    }, [loggedInUserData?._id, selectedUserData?._id]);

    const renderMessageItem = useCallback(
      ({ item }: { item: ReelMessage }) => {
        const isReceiver = item?.sender?._id === selectedUserData?._id;
        const isVoiceNote =
          item?.messageType === 'voice_note' && Boolean(item?.voiceNote?.audioUrl);
        const firstMediaType = item?.post?.media?.[0]?.mediaType;
        const isVideo = Boolean(firstMediaType && firstMediaType.startsWith('video'));
        const formattedDate = formatMessageTime(item);
        const media0 = item?.post?.media?.[0];
        const isProductMessage = item?.messageType === 'product' && item?.product;
        const isGiftOrderMessage = item?.messageType === 'gift_order';
        const isWishOrderMessage = item?.messageType === 'wish_order';
        const isPaymentRequestMessage = item?.messageType === 'payment_request';
        const isPaymentDeclineMessage = item?.messageType === 'payment_decline';

        if (isGiftOrderMessage || isWishOrderMessage) {
          const orderId = String((item as any)?.orderId ?? item?._id ?? '').trim();
          const title = isWishOrderMessage ? 'Wish Granted' : 'Sent a gift';
          const description = isWishOrderMessage
            ? 'I saw an item on your wish list and decided to gift you.'
            : 'I saw an item on iHolda shop and bought it for you.';
          const AccentGraphic = isWishOrderMessage ? WishOrderChat : GiftOrderChat;
          const accentColor = isWishOrderMessage ? '#F20B72' : '#045747';

          return (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (!orderId) {
                  toast.error(
                    isWishOrderMessage
                      ? 'Unable to open this wish order'
                      : 'Unable to open this gift order'
                  );
                  return;
                }

                navigation.navigate('MomentsStackNav', {
                  screen: 'GiftOrderDetails',
                  params: { orderId },
                });
              }}
              className={`p-2 h-full w-[58%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}
            >
              <View className="bg-white rounded-[18px] border border-[#D9D9D9] overflow-hidden shadow-sm">
                <View className="items-center justify-center bg-[#FBFBF8] py-6 px-4">
                  <AccentGraphic width={150} height={140} />
                </View>

                <View style={{ backgroundColor: accentColor }} className="px-4 py-3">
                  <Text className="text-center text-[16px] font-medium text-white">{title}</Text>
                </View>

                <View className="px-4 py-4 bg-white">
                  <Text className="text-[13px] leading-5 text-black">{description}</Text>
                </View>
              </View>

              <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
                {formattedDate}
              </Text>
            </TouchableOpacity>
          );
        }

        if (isPaymentRequestMessage) {
          const paymentRequestNote =
            typeof item?.post?.text === 'string' && item.post.text.trim().length > 0
              ? item.post.text.trim()
              : 'If the sender added a note to the payment request then it should be added here.';

          return (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ShopActivity', { initialTab: 'Buy Requests' })}
              className={`p-2 h-full w-[58%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}
            >
              <View className="bg-white rounded-[18px] border border-[#D9D9D9] overflow-hidden shadow-sm">
                <View className="items-center justify-center bg-[#FBFBF8]">
                  <FriendPayChat width={140} height={130} />
                </View>

                <View className="bg-[#7B4D1D] px-4 py-3">
                  <Text className="text-center text-[16px] font-medium text-white">
                    Payment request
                  </Text>
                </View>

                <View className="px-4 py-4 bg-white">
                  <Text className="text-[13px] leading-6 text-black">{paymentRequestNote}</Text>
                </View>
              </View>

              <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
                {formattedDate}
              </Text>
            </TouchableOpacity>
          );
        }

        if (isPaymentDeclineMessage) {
          return (
            <View className={`p-2 h-full w-[58%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
              <View className="bg-white rounded-[18px] border border-[#D9D9D9] overflow-hidden shadow-sm">
                <View className="items-center justify-center bg-[#FBFBF8]">
                  <PaymentDeclinedChat width={140} height={130} />
                </View>

                <View className="bg-[#FF734E] px-4 py-4">
                  <Text className="text-center text-[16px] font-medium text-white">
                    Payment request{'\n'}Declined
                  </Text>
                </View>
              </View>

              <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
                {formattedDate}
              </Text>
            </View>
          );
        }

        if (isProductMessage) {
          const product = typeof item.product === 'object' ? (item.product as any) : null;
          const v0 = Array.isArray((item as any)?.variants) ? (item as any).variants[0] : null;
          const productName = product?.name || 'Product';

          const productImage =
            (Array.isArray(v0?.image) && typeof v0.image[0] === 'string' && v0.image[0]) ||
            resolveProductImage(product) ||
            'https://picsum.photos/400';

          // ✅ price: prefer message variant price -> fallback to product.price -> fallback
          const priceValue = v0?.price ?? product?.price;
          return (
            <View className={`p-2 h-full w-[49%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
              <View className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <Image
                  source={{ uri: productImage }}
                  className="w-full h-28 bg-gray-200"
                  resizeMode="cover"
                />
                <View className="p-2">
                  <Text numberOfLines={1} className="text-[12px] text-black font-semibold">
                    {productName}
                  </Text>
                  {typeof priceValue === 'number' ? (
                    <MoneyText
                      amount={priceValue}
                      sourceCurrency="USD"
                      className="text-[10px] text-gray-500 mt-1"
                    />
                  ) : (
                    <Text className="text-[10px] text-gray-500 mt-1">
                      {priceValue ? String(priceValue) : 'Price unavailable'}
                    </Text>
                  )}

                  <TouchableOpacity
                    onPress={() => handleViewProduct(product)}
                    className="mt-2 bg-[#ECE9F9] py-1.5 rounded-md"
                  >
                    <Text className="text-[11px] text-center text-black">View item</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleAddToCartProduct(product)}
                    className="mt-2 bg-[#ECE9F9] py-1.5 rounded-md"
                  >
                    <Text className="text-[11px] text-center text-black">Add to cart</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
                {formattedDate}
              </Text>
            </View>
          );
        }

        if (isVoiceNote) {
          return (
            <VoiceNoteMessage
              id={item._id}
              audioUrl={String(item?.voiceNote?.audioUrl)}
              durationSeconds={Number(item?.voiceNote?.duration) || 0}
              avatarUrl={
                typeof item?.sender?.photo === 'string'
                  ? item.sender.photo
                  : isReceiver
                  ? selectedUserData?.photo
                  : loggedInUserData?.photo
              }
              avatarName={
                typeof item?.sender?.userName === 'string'
                  ? item.sender.userName
                  : isReceiver
                  ? selectedUserData?.userName
                  : loggedInUserData?.userName
              }
              isReceiver={isReceiver}
              formattedDate={formattedDate}
              isActive={activeVoiceNoteId === item._id}
              showShadow={isActive}
              onRequestPlay={setActiveVoiceNoteId}
              onPlaybackStopped={id => {
                setActiveVoiceNoteId(prev => (prev === id ? null : prev));
              }}
            />
          );
        }

        return (
          <TouchableOpacity
            onPress={() => {
              const postId = item?.post?._id;
              if (postId) {
                navigation.navigate('FeedDetailView', { postId });
                return;
              }
              toast.error('Unable to open this message');
            }}
            className={`p-2 h-full w-[49%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}
          >
            <View className="h-full w-full">
              {!media0 ? (
                <View className="h-full w-full bg-black rounded-t-md" />
              ) : isVideo ? (
                <View className="h-full w-full">
                  <Image
                    source={{
                      uri: item?.post?.thumbnail?.mediaId,
                    }}
                    className="w-full rounded-t-md h-full bg-black"
                  />
                  <AntDesign
                    name="play"
                    size={24}
                    color="#FFF"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      marginLeft: -12,
                      marginTop: -12,
                    }}
                  />
                </View>
              ) : (
                <Image
                  source={{ uri: media0.mediaId }}
                  className="w-full rounded-t-md h-full bg-black"
                />
              )}
            </View>
            {item?.post?.subText && (
              <View className="bg-[#e2e3e2] rounded-b-md">
                <Text className="text-black p-2">{item?.post?.subText}</Text>
              </View>
            )}
            <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
              {formattedDate}
            </Text>
          </TouchableOpacity>
        );
      },
      [
        activeVoiceNoteId,
        handleAddToCartProduct,
        handleViewProduct,
        loggedInUserData?.photo,
        loggedInUserData?.userName,
        navigation,
        resolveProductImage,
        selectedUserData?._id,
        selectedUserData?.photo,
        selectedUserData?.userName,
      ]
    );

    const handleMessageListScrollBeginDrag = useCallback((event: any) => {
      dragStartOffsetRef.current = event.nativeEvent.contentOffset.y;
    }, []);

    const handleMessageListScroll = useCallback(
      (event: any) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        onInnerScrollStateChange?.(offsetY <= TOP_THRESHOLD);

        if (
          scrollEnabled &&
          dragStartOffsetRef.current <= TOP_THRESHOLD &&
          offsetY < PULL_THRESHOLD
        ) {
          onRequestExpandHeader?.();
        }
      },
      [onInnerScrollStateChange, onRequestExpandHeader, scrollEnabled]
    );

    const renderFlatListItem = useCallback(
      ({ item, index }: { item: ReelMessage; index: number }) => (
        <View
          className={
            item?.messageType === 'voice_note'
              ? 'w-full my-1'
              : item?.messageType === 'product'
              ? 'w-full h-[280px] my-2'
              : item?.messageType === 'gift_order' ||
                item?.messageType === 'wish_order' ||
                item?.messageType === 'payment_request'
              ? 'w-full h-[300px] my-2'
              : item?.messageType === 'payment_decline'
              ? 'w-full h-[250px] my-2'
              : 'w-full h-48 my-2'
          }
          key={item?._id ?? index}
        >
          {renderMessageItem({ item })}
        </View>
      ),
      [renderMessageItem]
    );

    return (
      <View style={[styles.container, contentMinHeight ? { minHeight: contentMinHeight } : null]}>
        <View style={styles.messagesContainer}>
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="black" />
            </View>
          ) : (
            <FlatList
              style={styles.messagesContainer}
              contentContainerStyle={{
                flexGrow: 1,
                minHeight: contentMinHeight,
              }}
              data={reversedMessages}
              keyExtractor={(item, index) => item?._id ?? String(index)}
              renderItem={renderFlatListItem}
              ListEmptyComponent={
                <ChatEmptyState
                  description={`Messages${userName ? ` with ${userName}` : ''} will appear here`}
                />
              }
              scrollEnabled={scrollEnabled}
              onScroll={handleMessageListScroll}
              onScrollBeginDrag={handleMessageListScrollBeginDrag}
              scrollEventThrottle={16}
            />
          )}
        </View>

        {/* Progress indicator section at bottom */}
        {isUploading && (
          <View style={styles.progressSection}>
            {activeProgress.map((e: progressState) => (
              <View key={e.id} style={styles.progressItem}>
                <View style={styles.progressCircle}>
                  <CircularProgress
                    value={Math.round(e.progress)}
                    inActiveStrokeColor={'#ffff'}
                    inActiveStrokeOpacity={1}
                    activeStrokeWidth={2}
                    inActiveStrokeWidth={2}
                    radius={20}
                    showProgressValue={false}
                  />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                    allowFontScaling={false}
                    style={styles.progressLabel}
                  >
                    {Math.round(e.progress)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  }
);

// Use StyleSheet instead of className for critical positioning elements
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
  },
  messagesContainer: {
    flex: 1,
  },
  progressSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e2e2',
    backgroundColor: '#f9f9f9',
  },
  progressItem: {
    backgroundColor: 'rgba(128, 128, 128, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    width: 80,
    height: 80,
    padding: 8,
    marginHorizontal: 5,
  },
  progressCircle: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressLabel: {
    position: 'absolute',
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    minWidth: 30,
    includeFontPadding: false,
  },
});

export default Chat;
