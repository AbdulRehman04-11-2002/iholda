import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import AppKeyboardAvoidView from '../../../components/AppKeyboardAvoidView';
import Screen from '../../../components/Screen';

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

  const [streamMode, setStreamMode] = useState<'casual' | 'sell'>(sellLive ? 'sell' : 'casual');
  const [liveText, setLiveText] = useState<string>(liveTextValue ?? '');
  const [loading, setLoading] = useState(false);
  const [eligibilityModal, setEligibilityModal] = useState<boolean>(false);
  const [eligibilityMessage, setEligibilityMessage] = useState<string>('');
  const [coverMediaId, setCoverMediaId] = useState<string | null>(
    isHttpUrl(imageUri) ? imageUri : null
  );

  const uploadImageMutation = useUploadImageMutation();

  useEffect(() => {
    setStreamMode(sellLive ? 'sell' : 'casual');
  }, [sellLive]);

  useEffect(() => {
    setLiveText(liveTextValue ?? '');
  }, [liveTextValue]);

  useEffect(() => {
    setCoverMediaId(isHttpUrl(imageUri) ? imageUri : null);
  }, [imageUri]);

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
      toast.error('Cover is required before going live.', { duration: 3000 });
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
    if (!mediaId) return;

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
    if (!mediaId) return;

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
    loading || isUploadingCover || !hasCover || (isSellMode && (!menuID || !hasSelectedProducts));

  return (
    <Screen statusBarStyle="dark-content" background="black">
      <AppKeyboardAvoidView>
        <View className="flex-1 bg-black">
          {hasCover ? (
            <Image
              source={{ uri: imageUri }}
              resizeMode="cover"
              style={StyleSheet.absoluteFillObject}
            />
          ) : null}
          <View className="py-8 px-5 flex-1 bg-black">
            <View className="flex-row items-center justify-between">
              <Icons.CrossIcon color="#fff" onPress={() => navigation.goBack()} />
            </View>
            <View className="items-center w-full flex-1">
              <View className="h-[65%] w-[70%] mt-16 overflow-hidden rounded-xl">
                {hasCover ? (
                  <Image
                    className="h-full w-full rounded-md"
                    resizeMode="cover"
                    source={{ uri: imageUri }}
                  />
                ) : (
                  <View className="h-full w-full rounded-md bg-black/40 items-center justify-center px-8">
                    <Text className="text-white text-center">
                      Upload a cover image to continue.
                    </Text>
                  </View>
                )}
              </View>
              <TouchableOpacity
                onPress={openCoverPicker}
                className="border border-gray-400 w-full mt-4 py-3 rounded-2xl items-center"
              >
                <Text className="text-gray-200">{hasCover ? 'Change cover' : 'Upload cover'}</Text>
              </TouchableOpacity>
              <View className="border border-gray-400 w-full mt-3 rounded-2xl px-4 py-2">
                <TextInput
                  value={liveText}
                  onChangeText={setLiveText}
                  placeholder="Add a live title"
                  placeholderTextColor="#9CA3AF"
                  className="text-gray-200 text-center py-1"
                  selectionColor="#FFFFFF"
                  returnKeyType="done"
                />
              </View>
              <View className="items-center mt-auto mb-5 pt-6">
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
                {!hasCover ? (
                  <Text className="text-[#ff9d9d] mt-2 text-center">
                    Cover is required before going live.
                  </Text>
                ) : null}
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
                    onPress={() => setStreamMode('sell')}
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
