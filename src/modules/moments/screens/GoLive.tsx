import {
  ActivityIndicator,
  AppState,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icons from '../../../components/Icons';
import CreatorErrorModal from '../components/CreatorErrorModal';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { toast } from 'sonner-native';
import socketService from '../../../services/client/Socket';
import { SOCKET_EVENTS } from '../../../services/socket/events';
import { buildCreateStreamPayload } from '../../../services/socket/live';
import { useCreateStreamSocket } from '../hooks/useCreateStreamSocket';
import { useUploadImageMutation } from '../../../services/media/media.mutation';
import { useLinkedBusinessesQuery } from '../../../services/moments/moments.query';
import AppKeyboardAvoidView from '../../../components/AppKeyboardAvoidView';
import Screen from '../../../components/Screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';

const isHttpUrl = (uri?: string) => typeof uri === 'string' && /^https?:\/\//i.test(uri);
const getCoverMimeType = (uri?: string) => {
  if (!uri) return 'image/jpeg';
  const lower = uri.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.heic') || lower.endsWith('.heif')) return 'image/heic';
  return 'image/jpeg';
};
const getCoverFileName = (uri?: string) => {
  const mimeType = getCoverMimeType(uri);
  const extension = mimeType.split('/')[1] || 'jpg';
  return `live-cover-${Date.now()}.${extension}`;
};

const GoLive = ({ navigation, route }: any) => {
  const { imageUri, liveTextValue, sellLive, menuID, menuId } = route.params ?? {};
  const { user }: any = useSelector(userSelector);
  const { bottom, top } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const [isCameraInitialized, setIsCameraInitialized] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const cameraDevice = useCameraDevice(cameraType);

  const [streamMode, setStreamMode] = useState<'casual' | 'sell'>(sellLive ? 'sell' : 'casual');
  const [liveText, setLiveText] = useState<string>(liveTextValue ?? '');
  const [loading, setLoading] = useState(false);
  const [eligibilityModal, setEligibilityModal] = useState<boolean>(false);
  const [eligibilityMessage, setEligibilityMessage] = useState<string>('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(
    isHttpUrl(imageUri) ? imageUri : null
  );
  const titleInputRef = useRef<TextInput>(null);

  const uploadImageMutation = useUploadImageMutation();
  const linkedBusinessesQuery = useLinkedBusinessesQuery(false);

  useEffect(() => {
    setStreamMode(sellLive ? 'sell' : 'casual');
  }, [sellLive]);

  useEffect(() => {
    setLiveText(liveTextValue ?? '');
  }, [liveTextValue]);

  useEffect(() => {
    setCoverMediaId(isHttpUrl(imageUri) ? imageUri : null);
  }, [imageUri]);

  useEffect(() => {
    let mounted = true;
    const requestPermissions = async () => {
      if (!cameraPermission.hasPermission) {
        await cameraPermission.requestPermission();
      }
      if (!microphonePermission.hasPermission) {
        await microphonePermission.requestPermission();
      }
      if (mounted) {
        setIsCameraActive(true);
      }
    };
    void requestPermissions();

    return () => {
      mounted = false;
    };
  }, [cameraPermission, microphonePermission]);

  useEffect(() => {
    setIsCameraActive(isFocused);
  }, [isFocused]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        setIsCameraActive(isFocused);
      } else {
        setIsCameraActive(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isFocused]);

  useCreateStreamSocket({
    menuID,
    navigation,
    onLoadingChange: setLoading,
    onError: (errorMessage?: string) => {
      if (errorMessage) {
        setEligibilityMessage(errorMessage);
        setEligibilityModal(true);
      }
    },
  });

  const hasCover = Boolean(imageUri);
  const hasSelectedProducts = useMemo(
    () => (Array.isArray(menuId) ? menuId.length > 0 : Boolean(menuId)),
    [menuId]
  );
  const isUploadingCover = uploadImageMutation.isPending;

  const openCoverPicker = () => {
    navigation.navigate('GoLiveCover', {
      liveTextValue: liveText,
      sellLive: streamMode === 'sell',
      menuID,
      menuId,
    });
  };

  const ensureUploadedCover = useCallback(async () => {
    if (!imageUri) {
      return null;
    }

    if (coverMediaId) {
      return coverMediaId;
    }

    try {
      const uploadedUrl = await uploadImageMutation.mutateAsync({
        uri: imageUri,
        type: getCoverMimeType(imageUri),
        name: getCoverFileName(imageUri),
      });
      setCoverMediaId(uploadedUrl);
      return uploadedUrl;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to upload cover image.', { duration: 3000 });
      return null;
    }
  }, [coverMediaId, imageUri, uploadImageMutation]);

  const createCasualLive = useCallback(async () => {
    const mediaId = await ensureUploadedCover();

    setLoading(true);
    const payload = buildCreateStreamPayload({
      text: liveText,
      mediaId,
      userId: user?._id,
      streamType: 'casual',
    });
    socketService.emit(SOCKET_EVENTS.CREATE_STREAM, payload);
  }, [ensureUploadedCover, liveText, user?._id]);

  const createSellLive = useCallback(async () => {
    if (!menuID) {
      toast.error('Please link a store before starting sell live.', { duration: 3000 });
      return;
    }

    if (!hasSelectedProducts) {
      toast.error('Select at least one product before starting sell live.', { duration: 3000 });
      return;
    }

    const mediaId = await ensureUploadedCover();

    setLoading(true);
    const payload = buildCreateStreamPayload({
      text: liveText,
      mediaId,
      streamType: 'sell',
      linkedShop: menuID,
      menu: menuId,
      userId: user?._id,
    });
    socketService.emit(SOCKET_EVENTS.CREATE_STREAM, payload);
  }, [ensureUploadedCover, hasSelectedProducts, liveText, menuID, menuId, user?._id]);

  const isSellMode = streamMode === 'sell';
  const disablePrimaryAction =
    loading || isUploadingCover || (isSellMode && (!menuID || !hasSelectedProducts));

  const handleFlipCamera = useCallback(() => {
    setIsCameraInitialized(false);
    setCameraType(prev => (prev === 'front' ? 'back' : 'front'));
  }, []);

  const handleSellModePress = useCallback(async () => {
    if (menuID) {
      navigation.navigate('SelectItems', { menuID });
      return;
    }

    try {
      const result = await linkedBusinessesQuery.refetch();
      const payload = result?.data;
      const linkedStores =
        (Array.isArray(payload?.data) && payload.data) ||
        (Array.isArray(payload?.data?.linkedBusinesses) && payload.data.linkedBusinesses) ||
        (Array.isArray(payload?.data?.businesses) && payload.data.businesses) ||
        (Array.isArray(payload?.linkedBusinesses) && payload.linkedBusinesses) ||
        (Array.isArray(payload?.businesses) && payload.businesses) ||
        [];

      if (!linkedStores.length) {
        setStreamMode('casual');
        toast.error('Please link a store before starting sell live.', { duration: 3000 });
        return;
      }

      if (linkedStores.length === 1 && linkedStores[0]?._id) {
        navigation.navigate('SelectItems', { menuID: linkedStores[0]._id });
        return;
      }

      navigation.navigate('LinkStore', { linkedStore: linkedStores });
    } catch (error: any) {
      const fallbackMessage = 'Something went wrong';
      const errorMessage = typeof error?.message === 'string' ? error.message : fallbackMessage;
      setStreamMode('casual');
      toast.error(errorMessage || fallbackMessage, { duration: 3000 });
    }
  }, [linkedBusinessesQuery, menuID, navigation]);

  return (
    <Screen statusBarStyle="light-content" background="black">
      <AppKeyboardAvoidView>
        <View className="flex-1 bg-black">
          {cameraDevice ? (
            <View style={StyleSheet.absoluteFillObject}>
              <Camera
                style={StyleSheet.absoluteFillObject}
                device={cameraDevice}
                isActive={isFocused && isCameraActive}
                photo
                video={Platform.OS !== 'ios'}
                audio={microphonePermission.hasPermission}
                onInitialized={() => setIsCameraInitialized(true)}
              />
            </View>
          ) : null}
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.35)' }]} />

          <View
            className="px-5 flex-1"
            style={{ paddingBottom: Math.max(bottom, 12) + 8 }}
          >
            <View className="flex-row items-center justify-between" style={{ paddingTop: 5 }}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Icons.ArrowLeftIcon color="#fff" />
              </TouchableOpacity>
              <Text className="text-white text-[28px]">Live</Text>
              <TouchableOpacity onPress={handleFlipCamera} disabled={!isCameraInitialized}>
                <AntDesign
                  name="sync"
                  size={26}
                  color="#fff"
                  style={{ opacity: isCameraInitialized ? 1 : 0.6 }}
                />
              </TouchableOpacity>
            </View>
            <View className="items-center w-full flex-1">
              <View className="w-full mt-auto">
                <View className="w-full flex-row items-end mb-8">
                  <TouchableOpacity
                    onPress={openCoverPicker}
                    activeOpacity={0.85}
                    className="w-[94px] h-[124px] bg-[#F1F1F1] rounded-2xl items-center justify-start px-2 pt-2"
                  >
                    <Text className="text-[#151515] text-[16px] font-medium leading-5">
                      {hasCover ? 'Edit Cover' : 'Add Cover'}
                    </Text>
                    <View className="mt-auto mb-3 w-[58px] h-[58px] rounded-xl overflow-hidden items-center justify-center">
                      {hasCover ? (
                        <Image source={{ uri: imageUri }} resizeMode="cover" className="w-full h-full" />
                      ) : (
                        <Image
                          source={require('../../../../assets/images/cover-icon.png')}
                          resizeMode="contain"
                          className="w-[56px] h-[56px]"
                        />
                      )}
                    </View>
                  </TouchableOpacity>

                  <View className="ml-4 flex-1 h-[124px] rounded-2xl bg-[#2A2A2E] px-4 py-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-[#8A8A8A] text-[16px]">Live Title</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setIsEditingTitle(true);
                          requestAnimationFrame(() => titleInputRef.current?.focus());
                        }}
                      >
                        <Text className="text-white text-[16px]">Edit</Text>
                      </TouchableOpacity>
                    </View>

                    <View className="flex-1 items-center justify-center px-2">
                      {isEditingTitle ? (
                        <TextInput
                          ref={titleInputRef}
                          value={liveText}
                          onChangeText={setLiveText}
                          placeholder="Add a live title"
                          placeholderTextColor="#9CA3AF"
                          className="text-white text-[14px] w-full text-center"
                          selectionColor="#FFFFFF"
                          returnKeyType="done"
                          onBlur={() => setIsEditingTitle(false)}
                          onSubmitEditing={() => setIsEditingTitle(false)}
                        />
                      ) : (
                        <Text
                          className="text-white text-[14px] text-center"
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {liveText || 'Add a live title'}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>

                <View className="items-center pt-1">
                  <TouchableOpacity
                    onPress={isSellMode ? createSellLive : createCasualLive}
                    disabled={disablePrimaryAction}
                    className={`bg-white h-[56px] rounded-full flex-row w-[306px] items-center justify-center ${
                      disablePrimaryAction ? 'opacity-70' : ''
                    }`}
                  >
                    {loading || isUploadingCover ? (
                      <ActivityIndicator color="#000" />
                    ) : (
                      <>
                        <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
                        <Text className="text-[26.26px] text-black ml-[4px]">
                          {isSellMode ? 'Sell Live' : 'Go Live'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  {isSellMode && !hasSelectedProducts ? (
                    <Text className="text-[#ff9d9d] mt-2 text-center">
                      Select at least one product before starting sell live.
                    </Text>
                  ) : null}
                  {isSellMode && !menuID ? (
                    <Text className="text-[#ff9d9d] mt-2 text-center">
                      Link a store before starting sell live.
                    </Text>
                  ) : null}
                  <View className="flex-row items-center mt-1">
                    <TouchableOpacity
                      activeOpacity={0.7}
                      hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
                      className="px-4 py-2"
                      onPress={() => setStreamMode('casual')}
                    >
                      <Text
                        className={`text-[18px] font-medium ${
                          !isSellMode ? 'text-white' : 'text-[#383838]'
                        }`}
                      >
                        Casual
                      </Text>
                    </TouchableOpacity>
                    <View className="h-[15px] w-[2px] bg-white" />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
                      className="px-4 py-2"
                      onPress={() => {
                        setStreamMode('sell');
                        void handleSellModePress();
                      }}
                    >
                      <Text
                        className={`text-[18px] font-medium ${
                          isSellMode ? 'text-white' : 'text-[#383838]'
                        }`}
                      >
                        Sell
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>
          <CreatorErrorModal
            visible={eligibilityModal}
            setIsVisible={setEligibilityModal}
            heading="Notice!"
            para={eligibilityMessage}
            buttonText="Close"
            onpress={() => setEligibilityModal(false)}
          />
        </View>
      </AppKeyboardAvoidView>
    </Screen>
  );
};

export default GoLive;
