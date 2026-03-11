import {
  Pressable,
  View,
  Image,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import Input from '../../../components/Input';
import mime from 'mime';
import * as RNFS from '@dr.pogodin/react-native-fs';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { Video as VideCompressor, Image as ImageCompresor } from 'react-native-compressor';
import { createThumbnail } from 'react-native-create-thumbnail';
import CircularProgress from 'react-native-circular-progress-indicator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useRef, useState } from 'react';
import Video, { ResizeMode } from 'react-native-video';
import { resetState } from '../../../store/moments/momentsSlice';
import { TEXT_POST_COLOR } from '../../moments/constants';
import { text as themeText } from '../../../theme/text';
import { KeyboardStickyFooter } from '../../../components/keyboard';
import RNFetchBlob from 'react-native-blob-util';
import { uploadFile } from '../../../services/client/Upload';
import { tokensSelector } from '../../../store/auth/userSelectors';
import { Platform } from 'react-native';
import { useCreateRatingMutation } from '../../../services/rating/rating.mutation';
import { useCreateProductReviewMutation } from '../../../services/products/products.mutation';
import { toast } from 'sonner-native';
import { getReviewErrorMessage } from '../../../services/client/error';
import { generateUniqueId } from '../../../utils/helpers';
import Screen from '../../../components/Screen';

const PostReview = ({ route }: { route?: { params: any } }) => {
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [postProgress, setPostProgress] = useState(0);
  // Never let progress go backwards — blocks late RNFetchBlob progress events
  const maxProgressRef = useRef(0);
  const normalizeProgress = (value: number) => {
    if (!Number.isFinite(value)) return 0;
    const absolute = Math.abs(value);
    const percent = absolute <= 1 ? absolute * 100 : absolute;
    return Math.min(100, Math.max(0, percent));
  };
  const setProgressForward = (value: number) => {
    const next = Math.min(100, Math.max(0, Math.round(value)));
    if (next > maxProgressRef.current) {
      maxProgressRef.current = next;
      setPostProgress(next);
    }
  };
  const resetProgress = () => {
    maxProgressRef.current = 0;
    setPostProgress(0);
  };
  const stopLoading = () => {
    setIsLoading(false);
    resetProgress();
  };
  const completeWithNavigation = (onComplete: () => void) => {
    setProgressForward(100);
    setTimeout(() => {
      stopLoading();
      onComplete();
    }, 180);
  };
  const { token } = useSelector(tokensSelector);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [selectedRating, setSelectedRating] = useState(4);
  const [selectedCategory, setSelectedCategory] = useState('service');

  const restaurantId = route?.params?.restaurantId;
  const productId = route?.params?.productId;

  const { dispatch: dispatchNavigation, goBack, reset } = useNavigation<NavigationProp<any>>();
  const { bottom } = useSafeAreaInsets();
  const { mutateAsync: createRating } = useCreateRatingMutation();
  const { mutateAsync: createProductReview } = useCreateProductReviewMutation();

  const { postType, text } = route ? route.params : { postType: 'PHOTO', text: '' };

  const isFocused = useIsFocused();
  const dispatch = useDispatch();

  const moments = useSelector(allMomentsSelector);

  const handlePostRestaurantReview = async () => {
    if (isLoading) return;
    try {
      resetProgress();
      setIsLoading(true);
      console.log('🚀 ~ handlePostRestaurantReview ~ moments:', moments);
      const mediaUri = moments[0]?.localUri;

      let imageObject, videoObject;
      let thumbnailResult: { path?: string } | null = null;

      const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');

      if (mediaUri) {
        if (isVideo) {
          const result = await VideCompressor.compress(
            mediaUri.replace('file://', ''),
            { compressionMethod: 'auto' },
            cProgress => {
              // Compression occupies 0-50%
              setProgressForward(normalizeProgress(cProgress) / 2);
            }
          );

        // Create thumbnail for video (same as PostPreviewScreen / SlideRecordScreen)
        thumbnailResult = await createThumbnail({
          url: result,
          timeStamp: 1000,
        });

        // const newVideoUri = 'file://' + mediaUri;
        let newVideoUri = result;
        // if (newVideoUri.includes('file://')) newVideoUri = newVideoUri.replace('file://', '');

        if (Platform.OS === 'android') {
          videoObject = {
            name: newVideoUri?.split('/')?.pop(),
            // height: 1920,
            // width: 1080,
            type: mime.getType(newVideoUri),
            uri: newVideoUri,
          };
        } else {
          let localPath = newVideoUri;
          if (!localPath.includes('private')) {
            localPath = localPath.replace('/var', '/private/var');
          }
          localPath = localPath.replace('file://', '');

          videoObject = {
            name: newVideoUri?.split('/')?.pop(),
            type: mime.getType(newVideoUri),
            uri: localPath,
          };
        }
        } else {
          if (Platform.OS === 'android') {
            const imageUri = 'file://' + mediaUri;

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(imageUri),
              uri: imageUri,
            };
          } else {
            let localPath = mediaUri;
            if (!localPath.includes('private')) {
              localPath = localPath.replace('/var', '/private/var');
            }

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(mediaUri),
              uri: localPath.replace('file://', ''),
            };
          }
        }
      }

      const media: any = imageObject?.uri ? imageObject : videoObject;

      // if (media) formdata.append('media', media);

      const id = generateUniqueId();

      // Validate and process media path
      let processedMediaPath = media?.uri;
      if (!processedMediaPath || processedMediaPath.trim() === '') {
        stopLoading();
        toast.error('Invalid media path');
        return;
      }

      // Verify file exists for iOS
      if (Platform.OS === 'ios') {
        try {
          const exists = await RNFS.exists(processedMediaPath);
          if (!exists) {
            // Try alternative path
            const altPath = processedMediaPath.replace('/private/var/', '/var/');
            const altExists = await RNFS.exists(altPath);
            if (altExists) {
              processedMediaPath = altPath;
            } else {
              throw new Error('Review media file not found');
            }
          }
        } catch (error) {
          console.error('Review media file check error:', error);
          stopLoading();
          toast.error('Media file not found');
          return;
        }
      }

      const uploadData = [
        {
          name: isVideo ? 'media' : 'photo', // Use 'media' for videos, 'photo' for images
          filename: media?.name,
          type: media?.type,
          data: RNFetchBlob.wrap(processedMediaPath),
        },
      ];
      if (isVideo && thumbnailResult?.path) {
        const thumbnailPath = thumbnailResult.path;

        // Validate thumbnail path
        if (!thumbnailPath || thumbnailPath.trim() === '') {
          console.warn('Invalid thumbnail path, skipping thumbnail upload');
        } else {
          uploadData.push({
            name: 'thumbnail',
            filename: thumbnailPath.split('/').pop(),
            type: mime.getType(thumbnailPath) || 'image/jpeg',
            data: RNFetchBlob.wrap(thumbnailPath),
          });
        }
      }
      uploadFile(
        uploadData,
        (d, rId) => {
          try {
          console.log('🚀 ~ makePost ~ d:', d);
          if (d?.statusCode === 400) {
            stopLoading();
            toast.error('Unable to upload', {
              description: 'Your post contains inappropriate content.',
            });
            return;
          }
          if (d?.statusCode !== 200) {
            stopLoading();
            toast.error('Something went wrong.');
            return;
          }

        const responseData = d?.data?.data;
        console.log('🚀 ~ handlemedia ~ responseData:', responseData);
        const firstIfArray = (val: unknown) =>
          Array.isArray(val) && val.length > 0 ? val[0] : val;
        const photoUrl = firstIfArray(responseData?.photo) ?? responseData?.photo;
        const videoUrl = firstIfArray(responseData?.video) ?? responseData?.video;
        const thumbnailUrl =
          firstIfArray(responseData?.thumbnail) ?? responseData?.thumbnail;

        // Build media array as [{ mediaType, mediaId }] for image or video
        const mediaArray: Array<{ mediaType: string; mediaId: string }> = [];
        if (videoUrl) {
          mediaArray.push({
            mediaType: 'video/mp4',
            mediaId: typeof videoUrl === 'string' ? videoUrl : String(videoUrl),
          });
        }
        if (photoUrl) {
          mediaArray.push({
            mediaType: 'image/jpeg',
            mediaId: typeof photoUrl === 'string' ? photoUrl : String(photoUrl),
          });
        }
        if (mediaArray.length === 0 && (thumbnailUrl ?? responseData?.media)) {
          const fallback = thumbnailUrl ?? responseData?.media;
          const url = typeof fallback === 'string' ? fallback : firstIfArray(fallback);
          if (url) {
            mediaArray.push({
              mediaType: 'image/jpeg',
              mediaId: String(url),
            });
          }
        }

        const reqData: any = {
          post: {
            media: mediaArray,
          },
          star: selectedRating,
          to: restaurantId,
          categories: [selectedCategory],
          type: 'restaurant',
        };
        if (videoUrl && thumbnailUrl) {
          reqData.post.thumbnail = {
            mediaId: typeof thumbnailUrl === 'string' ? thumbnailUrl : String(thumbnailUrl),
            mediaType: 'image/png',
          };
        }
        console.log('🚀 ~ handlePostRestaurantReview ~ reqData:', reqData);
        if (caption.trim().length) reqData.post['text'] = caption;

        // Upload complete — jump to 100 before API call
        setProgressForward(100);

        createRating(reqData)
          .then(data => {
            console.log('🚀 ~ postData70 ~ data:', data?.data?.post);
            completeWithNavigation(() =>
              reset({
                index: 1,
                routes: [
                  { name: 'BottomTabs' },
                  { name: 'ReviewSuccess', params: { type: 'accept' } },
                ],
              })
            );
          })
          .catch((err: any) => {
            stopLoading();
            toast.error(getReviewErrorMessage(err));
          });
          } catch (error) {
            console.error('Restaurant review upload callback error:', error);
            stopLoading();
            toast.error('Unable to post review');
          }
        },
        id,
        (_postId, progress) => {
          const normalizedProgress = normalizeProgress(progress);
          if (isVideo) {
            // Upload occupies 50-100% (compression already used 0-50%)
            setProgressForward(50 + normalizedProgress / 2);
          } else {
            // Image: full 0-100%
            setProgressForward(normalizedProgress);
          }
        },
        token
      );

      return;
    } catch (error) {
      console.error('Restaurant review submit error:', error);
      stopLoading();
      toast.error('Unable to post review');
      return;
    }
  };

  const handleProductReview = async () => {
    if (isLoading) return;
    if (!productId) {
      toast.error('Product ID is required for product review');
      return;
    }
    try {
      resetProgress();
      setIsLoading(true);
      console.log('🚀 ~ handleProductReview ~ moments:', moments);

      const mediaUri = moments[0]?.localUri;
      let imageObject, videoObject;
      let thumbnailResult: { path?: string } | null = null;

      const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');

      if (mediaUri) {
        if (isVideo) {
          const result = await VideCompressor.compress(
            mediaUri.replace('file://', ''),
            { compressionMethod: 'auto' },
            cProgress => {
              // Compression occupies 0-50%
              setProgressForward(normalizeProgress(cProgress) / 2);
            }
          );

        thumbnailResult = await createThumbnail({
          url: result,
          timeStamp: 1000,
        });

        let newVideoUri = result;

        if (Platform.OS === 'android') {
          videoObject = {
            name: newVideoUri?.split('/')?.pop(),
            type: mime.getType(newVideoUri),
            uri: newVideoUri,
          };
        } else {
          let localPath = newVideoUri;
          if (!localPath.includes('private')) {
            localPath = localPath.replace('/var', '/private/var');
          }
          localPath = localPath.replace('file://', '');

          videoObject = {
            name: newVideoUri?.split('/')?.pop(),
            type: mime.getType(newVideoUri),
            uri: localPath,
          };
        }
        } else {
          if (Platform.OS === 'android') {
            const imageUri = 'file://' + mediaUri;

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(imageUri),
              uri: imageUri,
            };
          } else {
            let localPath = mediaUri;
            if (!localPath.includes('private')) {
              localPath = localPath.replace('/var', '/private/var');
            }

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(mediaUri),
              uri: localPath.replace('file://', ''),
            };
          }
        }
      }

      const media: any = imageObject?.uri ? imageObject : videoObject;
      const id = generateUniqueId();

      // Validate and process media path
      let processedMediaPath = media?.uri;
      if (!processedMediaPath || processedMediaPath.trim() === '') {
        stopLoading();
        toast.error('Invalid media path');
        return;
      }

      // Verify file exists for iOS
      if (Platform.OS === 'ios') {
        try {
          const exists = await RNFS.exists(processedMediaPath);
          if (!exists) {
            // Try alternative path
            const altPath = processedMediaPath.replace('/private/var/', '/var/');
            const altExists = await RNFS.exists(altPath);
            if (altExists) {
              processedMediaPath = altPath;
            } else {
              throw new Error('Product review media file not found');
            }
          }
        } catch (error) {
          console.error('Product review media file check error:', error);
          stopLoading();
          toast.error('Media file not found');
          return;
        }
      }

      const uploadData = [
        {
          name: isVideo ? 'media' : 'photo',
          filename: media?.name,
          type: media?.type,
          data: RNFetchBlob.wrap(processedMediaPath),
        },
      ];

      if (isVideo && thumbnailResult?.path) {
        const thumbnailPath = thumbnailResult.path;

        // Validate thumbnail path
        if (!thumbnailPath || thumbnailPath.trim() === '') {
          console.warn('Invalid thumbnail path, skipping thumbnail upload');
        } else {
          uploadData.push({
            name: 'thumbnail',
            filename: thumbnailPath.split('/').pop(),
            type: mime.getType(thumbnailPath) || 'image/jpeg',
            data: RNFetchBlob.wrap(thumbnailPath),
          });
        }
      }

      uploadFile(
        uploadData,
        (d, rId) => {
          try {
          console.log('🚀 ~ handleProductReview upload response:', d);
          if (d?.statusCode === 400) {
            stopLoading();
            toast.error('Unable to upload', {
              description: 'Your post contains inappropriate content.',
            });
            return;
          }
          if (d?.statusCode !== 200) {
            stopLoading();
            toast.error('Something went wrong.');
            return;
          }

        const responseData = d?.data?.data;
        console.log('🚀 ~ handleProductReview ~ responseData:', responseData);
        
        const firstIfArray = (val: unknown) =>
          Array.isArray(val) && val.length > 0 ? val[0] : val;
        const photoUrl = firstIfArray(responseData?.photo) ?? responseData?.photo;
        const videoUrl = firstIfArray(responseData?.video) ?? responseData?.video;
        const thumbnailUrl = firstIfArray(responseData?.thumbnail) ?? responseData?.thumbnail;

        // Build media array
        const mediaArray: Array<{ mediaType: string; mediaId: string }> = [];
        if (videoUrl) {
          mediaArray.push({
            mediaType: 'video/mp4',
            mediaId: typeof videoUrl === 'string' ? videoUrl : String(videoUrl),
          });
        }
        if (photoUrl) {
          mediaArray.push({
            mediaType: 'image/jpeg',
            mediaId: typeof photoUrl === 'string' ? photoUrl : String(photoUrl),
          });
        }
        if (mediaArray.length === 0 && (thumbnailUrl ?? responseData?.media)) {
          const fallback = thumbnailUrl ?? responseData?.media;
          const url = typeof fallback === 'string' ? fallback : firstIfArray(fallback);
          if (url) {
            mediaArray.push({
              mediaType: 'image/jpeg',
              mediaId: String(url),
            });
          }
        }

        // Build product review request data
        const reqData: any = {
          post: {
            media: mediaArray,
          },
          star: selectedRating,
          description: caption.trim() || `${selectedRating * 20}% recommended`,
          categories: [selectedCategory],
          productVariantId: productId,
        };

        if (videoUrl && thumbnailUrl) {
          reqData.post.thumbnail = {
            mediaId: typeof thumbnailUrl === 'string' ? thumbnailUrl : String(thumbnailUrl),
            mediaType: 'image/png',
          };
        }

        console.log('🚀 ~ handleProductReview ~ reqData:', reqData);
        // Upload complete — jump to 100 before API call
        setProgressForward(100);

        createProductReview(reqData)
          .then(data => {
            console.log('🚀 ~ Product review created:', data);
            completeWithNavigation(() =>
              reset({
                index: 1,
                routes: [
                  { name: 'BottomTabs' },
                  { name: 'ReviewSuccess', params: { type: 'accept', isProduct: true } },
                ],
              })
            );
          })
          .catch((err: any) => {
            stopLoading();
            console.error('Product review error:', err);
            toast.error(getReviewErrorMessage(err));
          });
          } catch (error) {
            console.error('Product review upload callback error:', error);
            stopLoading();
            toast.error('Unable to post review');
          }
        },
        id,
        (_postId, progress) => {
          const normalizedProgress = normalizeProgress(progress);
          if (isVideo) {
            // Upload occupies 50-100% (compression already used 0-50%)
            setProgressForward(50 + normalizedProgress / 2);
          } else {
            // Image: full 0-100%
            setProgressForward(normalizedProgress);
          }
        },
        token
      );

      return;
    } catch (error) {
      console.error('Product review submit error:', error);
      stopLoading();
      toast.error('Unable to post review');
      return;
    }
  };

  // Determine which handler to use based on productId
  const handleSubmitReview = productId ? handleProductReview : handlePostRestaurantReview;

  useEffect(() => {
    return () => {
      dispatch(resetState());
    };
  }, []);

  return (
    <Screen statusBarStyle="dark-content">
      <View className="flex-1 justify-center ">
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <View style={styles.progressWrap}>
              <CircularProgress
                value={postProgress}
                maxValue={100}
                duration={220}
                inActiveStrokeColor={'#ffff'}
                inActiveStrokeOpacity={1}
                showProgressValue={false}
                activeStrokeWidth={8}
                inActiveStrokeWidth={8}
                radius={60}
              />
              <Text style={styles.progressLabel}>{`${postProgress}%`}</Text>
            </View>
          </View>
        )}
        <View style={{ flex: 1, width: '100%', zIndex: 9999 }}>
          {isFocused ? (
            <View className="w-full h-full">
              {moments[0]?.type === 'VIDEO' ? (
                <Video
                  repeat
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={ResizeMode.COVER}
                  // useNativeControls
                  source={{
                    uri: moments[0].localUri,
                  }}
                />
              ) : moments[0]?.type === 'PHOTO' ? (
                <Image
                  resizeMode="cover"
                  className="flex-1 w-full"
                  source={{
                    uri: moments[0].localUri?.includes('file://')
                      ? moments[0].localUri
                      : 'file://' + moments[0].localUri,
                  }}
                />
              ) : postType === 'Text' ? (
                <>
                  <View
                    style={{ backgroundColor: TEXT_POST_COLOR }}
                    className={`w-full h-full justify-center items-center`}
                  >
                    <Text
                      style={{
                        zIndex: 9999,
                        fontSize: 19,
                        color: 'black',
                        textAlign: 'center',
                      }}
                    >
                      {text}
                    </Text>
                  </View>
                </>
              ) : null}
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                }}
              >
                <View className="px-6">
                  <Header showBackIcon backIconColor="white" />
                </View>
                <KeyboardStickyFooter
                  style={{ position: 'absolute', left: 0, right: 0, bottom: isKeyboardVisible ? 0 : 8 }}
                >
                  <View
                    className={`w-full justify-center items-center px-${isKeyboardVisible ? 0 : 5}`}
                  >
                    <View className="flex-row justify-center gap-2 bottom-4">
                      {[1, 2, 3, 4, 5].map(e => (
                        <TouchableOpacity onPress={() => setSelectedRating(e)}>
                          {selectedRating >= e ? (
                            <Antdesign key={e} name="star" color={'#ffc859'} size={30} />
                          ) : (
                            <Antdesign key={e} name="staro" color={'#FFF'} size={30} />
                          )}
                        </TouchableOpacity>
                      ))}
                    </View>

                    {isKeyboardVisible ? (
                      <View className={'w-full bg-white rounded-t-2xl px-2 pb-10'}>
                        <TouchableOpacity
                          // onPress={Keyboard.dismiss}
                          onPress={() => setIsKeyboardVisible(false)}
                        >
                          <Icons.CrossIcon className="ml-1 mt-2 mb-3" />
                        </TouchableOpacity>
                        <View className={'border border-[#d9d7d7] rounded-2xl pt-5 px-4 pb-2'}>
                          <Input
                            autoFocus
                            value={caption}
                            onChangeText={setCaption}
                            placeholder={'Add your experience and review here. (Optional)'}
                            customInputClass={!isKeyboardVisible ? 'w-full' : 'w-full px-0 py-0'}
                            style={{ color: isKeyboardVisible ? 'black' : 'white' }}
                            placeholderTextColor={isKeyboardVisible ? '#000' : '#fff'}
                          />

                          <View className="flex-row gap-2 mt-24">
                            {['service', 'food', 'hygiene'].map(c => (
                              <TouchableOpacity
                                onPress={() => setSelectedCategory(c)}
                                className="bg-[#740ef5] py-2 px-3 rounded-md items-center justify-center flex-row flex-1"
                              >
                                <Text
                                  className={themeText({
                                    type: 'm16',
                                    class: `text-white capitalize`,
                                  })}
                                >
                                  {c}
                                </Text>
                                <View className="border border-white items-center justify-center rounded-full h-[14] w-[14] overflow-hidden ml-2">
                                  <View
                                    className={`bg-${
                                      selectedCategory === c ? 'white' : '#740ef5'
                                    } w-[7] h-[7] rounded-full`}
                                  />
                                </View>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      </View>
                    ) : (
                      <View className={`w-full `}>
                        <View className={'w-full'}>
                          <TouchableWithoutFeedback
                            onPress={() => {
                              setIsKeyboardVisible(true);
                              //  setTimeout(() => {
                              //    ref_input?.current?.focus();
                              //  }, 100);
                            }}
                          >
                            <View
                              style={{
                                borderWidth: 1,
                                borderColor: 'white',
                                paddingHorizontal: 20,
                                paddingVertical: 15,
                                borderRadius: 50,
                              }}
                            >
                              <Text className="w-full px-0 py-0 text-white">
                                {caption.trim() ? caption : 'Write review here'}
                              </Text>
                            </View>
                          </TouchableWithoutFeedback>
                        </View>
                      </View>
                    )}
                  </View>
                </KeyboardStickyFooter>
              </View>
            </View>
          ) : null}
        </View>
        {!isKeyboardVisible && (
          <KeyboardStickyFooter>
            <View
              className="flex-row w-full px-6 bg-black justify-center"
              style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}
            >
              <Pressable
                onPress={handleSubmitReview}
                disabled={isLoading}
                className={`rounded-full px-8 h-12 items-center justify-center ${
                  isLoading ? 'bg-[#d9d9d9]' : 'bg-white'
                }`}
              >
                <Text
                  className={themeText({
                    type: 'm16',
                    class: `text-center ${isLoading ? 'text-[#6b6b6b]' : 'text-black'}`,
                  })}
                >
                  {isLoading
                    ? 'Posting...'
                    : productId
                    ? 'Post Product Review'
                    : 'Post Review'}
                </Text>
              </Pressable>
            </View>
          </KeyboardStickyFooter>
        )}
      </View>
    </Screen>
  );
};

export default PostReview;

const styles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999999999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  progressWrap: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressLabel: {
    position: 'absolute',
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    minWidth: 92,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
