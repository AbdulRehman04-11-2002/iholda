import React, { useCallback } from 'react';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Text, TouchableOpacity, View, StyleSheet, Platform } from 'react-native';
import { BackdropPressBehavior } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import { useMutation } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';
import { modalInitialState, showModal } from '../../../store/modal/modalSlice';
import { useNavigation, useRoute } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as RNFS from '@dr.pogodin/react-native-fs';
// import { FFmpegKit, FFmpegKitConfig } from 'ffmpeg-kit-react-native';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { feedApi } from '../../../api/feed/feed.api';
import { metApi } from '../../../api/met/met.api';

interface Props {
  backdropDisappearsIndex?: number;
  backdropAppearsIndex?: number;
  backdropPressBehavior?: BackdropPressBehavior;
  renderBackdrop?: boolean;
  sheetRef: React.Ref<BottomSheetMethods>;
  snapPoints: (string | number)[];
  post: any;
  callback?: () => void;
  showDelete: boolean;
  openShareModal?: () => void;
  bookmarkPost: (postId: string) => void;
}

// export const convertExternalStorageUriToAbsolutePath = (uri: any) => {
//   console.log('external');
//   let dirToRead = uri.split('tree')[1];
//   dirToRead = '/storage/emulated/0/Download';
//   console.log(dirToRead);
//   return decodeURIComponent(dirToRead);
// };

// export const convertInternalStoragePathToAbsolutePath = (uri: any) => {
//   console.log('internal');
//   let dirToRead = uri?.split('primary')[1];
//   const InternalStoragePath = RNFS.ExternalStorageDirectoryPath;
//   console.log(InternalStoragePath);
//   dirToRead = InternalStoragePath + dirToRead.replace(/%3A/g, '%2F');
//   console.log(dirToRead);
//   return decodeURIComponent(dirToRead);
// };

export default function PostOptionsBottom({
  backdropDisappearsIndex = -1,
  backdropAppearsIndex = 0,
  backdropPressBehavior = 'close',
  renderBackdrop = true,
  sheetRef,
  snapPoints,
  post = {},
  callback,
  showDelete,
  openShareModal,
  bookmarkPost,
}: Props) {
  const { mutate: deleteMet, isLoading } = useMutation({ mutationFn: metApi.deleteMet });
  const { mutate: deletePost, isLoading: isPostDeleteLoading } = useMutation({
    mutationFn: (postId: string) => feedApi.deleteUserPost(postId),
  });
  const dispatch = useDispatch();
  const navigation: any = useNavigation();
  const { name: screen } = useRoute();

  const {
    _id: postId = '',
    met = {},
    media = [],
    user: { userName: username = 'DefaultUser' } = {},
  } = post?.data || post?.bookmark || post?.bookmark?.post || post || {};

  const metId = met?._id || '';
  const Backdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        pressBehavior={backdropPressBehavior}
        disappearsOnIndex={backdropDisappearsIndex}
        appearsOnIndex={backdropAppearsIndex}
      />
    ),
    []
  );

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
  };

  const downloadAndSaveWatermark = async (url: string) => {
    const filename = url.split('/').pop();
    const localPath = `${RNFS.DocumentDirectoryPath}/${filename}`;
    const exists = await RNFS.exists(localPath);
    if (exists) {
      console.log('Watermark image already exists:', localPath);
      return localPath;
    }
    try {
      await RNFS.downloadFile({
        fromUrl: url,
        toFile: localPath,
      }).promise;
      console.log('Watermark image downloaded:', localPath);
      return localPath;
    } catch (error) {
      console.error('Failed to download watermark image:', error);
      throw error;
    }
  };

  async function downloadAndSaveFontFile(url: string) {
    const filename = url.split('/').pop();
    const localPath = `${RNFS.DocumentDirectoryPath}/${filename}`;

    const exists = await RNFS.exists(localPath);
    if (exists) {
      console.log('Font file already exists:', localPath);
      return localPath;
    }
    try {
      await RNFS.downloadFile({
        fromUrl: url,
        toFile: localPath,
      }).promise;
      console.log('Font file downloaded:', localPath);
      return localPath;
    } catch (error) {
      console.error('Failed to download font file:', error);
      throw error;
    }
  }

  const requestPermissions = async () => {
    try {
      const permission = await request(PERMISSIONS.IOS.MEDIA_LIBRARY);
      console.log('🚀 ~ requestPermissions ~ permission:', permission);
      if (permission === RESULTS.GRANTED) {
        console.log('Permission granted');
        return true;
      } else {
        console.log('Permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  };

  const applyWatermarkAndConvert = async (
    watermarkPath: string,
    mediaItem: any,
    fontPath: string,
    directoryUri: string
  ) => {
    // FFmpegKitConfig.setFontDirectory(
    //   Platform.OS === 'ios' ? '/System/Library/Fonts' : '/system/fonts'
    // );
    let outputMediaPath;
    let command;
    const text = `iHolda\\:  ${username}`;
    const fontSize = 18;
    const textColor = 'white';
    // Set the watermark size as a fraction of the media's width.
    const watermarkScale = 0.032; // Approximately 3.2% of the video width

    const type = mediaItem.mediaType.includes('video') ? 'video' : 'photo';

    if (type === 'video') {
      const m3u8Url = getVideoLink(mediaItem.mediaId);
      outputMediaPath = `${directoryUri}iHolda_${mediaItem.mediaId.slice(0, 10)}.mp4`;
      command = `-y -i "${m3u8Url}" -i "${watermarkPath}" -filter_complex "[1:v]scale=iw*${watermarkScale}:-1[wm];[0:v][wm]overlay=x=(main_w-overlay_w)/2:y=main_h-overlay_h-35[video];[video]drawtext=fontfile='${fontPath}':text='${text}':fontcolor=${textColor}:fontsize=${fontSize}:x=(main_w-text_w)/2:y=main_h-text_h-10" -c:v libx264 -c:a aac "${outputMediaPath}"`;
    } else if (type === 'photo') {
      const imageUrl = getImageLink(mediaItem.mediaId);
      outputMediaPath = `${directoryUri}iHolda_${mediaItem.mediaId.slice(0, 10)}.jpg`;
      command = `-y -i "${imageUrl}" -i "${watermarkPath}" -filter_complex "[1:v]scale=iw*${watermarkScale}:-1[wm];[0:v][wm]overlay=x=(main_w-overlay_w)/2:y=main_h-overlay_h-35[video];[video]drawtext=fontfile='${fontPath}':text='${text}':fontcolor=${textColor}:fontsize=${fontSize}:x=(main_w-text_w)/2:y=main_h-text_h-10" -update true "${outputMediaPath}"`;
    }
    console.log('🚀 ~ command:', command);

    try {
      if (!command) return;
      // const res = await FFmpegKit.execute(command);
      // console.log('🚀 ~ res:', res);
      // if (outputMediaPath && Platform.OS === 'ios') {
      //   await CameraRoll.saveAsset(outputMediaPath, { type });
      // }
      console.log('Media processing successful:', outputMediaPath);
      return outputMediaPath;
    } catch (error) {
      console.error('Failed to process media:', error);
      throw error;
    }
  };

  const processMedia = async () => {
    if (
      (post?.bookmark?.post?.media && post?.bookmark?.post?.media?.length > 0) ||
      (media && media.length > 0)
    ) {
      // const req = await requestPermissions();
      // if(!req) return;s
      // return

      // const imageUrl = getImageLink(media[0].mediaId);
      // console.log('🚀 ~ processMedia ~ imageUrl:', imageUrl);
      // if (Platform.OS === 'ios') {
      //   await CameraRoll.saveAsset(imageUrl,{
      //     type: "photo"
      //   });
      //   return;
      // }

      Toast.show({
        type: 'info',
        text1: 'Downloading Media',
        text2: 'Please wait until all media is downloaded.',
      });

      const mediaToBeDownload = media;

      //       console.log("🚀 ~ processMedia ~ RNFS.DocumentDirectoryPath:", RNFS.DocumentDirectoryPath)
      // return;

      try {
        const apiResponse = await feedApi.downloadPost({ postId });
        if (apiResponse.statusCode !== 200) {
          Toast.show({
            type: 'error',
            text1: 'Failed to prepare download',
            text2: 'Server responded with an error: ' + apiResponse.statusCode,
          });
          return;
        }

        const fontPath = await downloadAndSaveFontFile(
          'https://fastupload.io/en/0KmeE3KAZaDm/VjulvranXD5gGw7/BnkmW9Y9azR0y/Roboto-Bold.ttf'
        );
        const watermarkPath = await downloadAndSaveWatermark('https://i.ibb.co/fvTC1sb/icon3.png');
        console.log('🚀 ~ processMedia ~ watermarkPath:', watermarkPath);

        await Promise.all(
          mediaToBeDownload.map(async (mediaItem: any, index: number) => {
            try {
              const outputMediaPath = await applyWatermarkAndConvert(
                watermarkPath,
                mediaItem,
                fontPath,
                Platform.OS === 'ios'
                  ? `${RNFS.LibraryDirectoryPath}/`
                  : '/storage/emulated/0/Download/'
              );
              console.log(`Media processed successfully: ${outputMediaPath}`);

              if (Platform.OS === 'ios' && outputMediaPath) {
                let localPath = outputMediaPath;
                if (!localPath.includes('private')) {
                  localPath = localPath.replace('/var', '/private/var');
                }
                console.log('🚀 ~ media.map ~ localPath:', localPath);

                const res = await CameraRoll.saveAsset(localPath);
                console.log('🚀 ~ media.map ~ res:', res);

                // const options = {
                //   title: 'Save Video',
                //   message: 'Save this media to your gallery!',
                //   url: `file://${localPath}`,
                //   failOnCancel: false,
                // };
                // await Share.open(options);
              }

              // if (localPath) {
              //   const res = await CameraRoll.saveAsset(localPath, {
              //     type: 'photo',
              //   });
              //   console.log('🚀 ~ media.map ~ res:', res);
              // }
              Toast.show({
                type: 'success',
                text1: `Media ${index + 1} of ${media.length} downloaded successfully`,
              });
            } catch (error: any) {
              console.error(`Failed to process media item ${index + 1}:`, error);
              Toast.show({
                type: 'error',
                text1: `Error processing media ${index + 1}`,
                text2: error.message,
              });
            }
          })
        );

        Toast.show({
          type: 'success',
          text1: 'Media downloaded successfully',
          text2: 'All media has been successfully processed and downloaded.',
        });
      } catch (error: any) {
        Toast.show({
          type: 'error',
          text1: 'API call failed',
          text2: 'Failed to download post information: ' + error.message,
        });
      }
    } else {
      Toast.show({
        type: 'info',
        text1: 'No media to process',
        text2: 'The media array is empty.',
      });
    }
  };

  const handleDelete = () => {
    dispatch(
      showModal({
        visible: true,
        text1: 'Delete post',
        text2: 'Are you sure you want to delete this post?',
        buttonText: 'loading',
        buttonCallback: handleDelete,
        closeModal: closeModal,
      })
    );

    const mutate = metId ? deleteMet : deletePost;
    const id = metId ? metId : postId;
    console.log('🚀 ~ handleDelete ~ postId:', postId);
    console.log('🚀 ~ handleDelete ~ metId:', metId);

    mutate(id, {
      onSuccess: () => {
        closeModal();

        setTimeout(() => {
          if (screen !== 'Feed') navigation.goBack();

          dispatch(
            showModal({
              visible: true,
              text1: 'Post deleted',
              text2: '',
              buttonText: 'Close',
              buttonCallback: () => {
                closeModal();
                if (callback) callback();
              },
              closeModal: () => {
                closeModal();
                if (callback) callback();
              },
            })
          );
        }, 200);
      },
      onError: err => {
        console.log('🚀 ~ onPressDelete ~ err:', err);
        Toast.show({
          type: 'error',
          text1: 'Something went wrong',
        });
        closeModal();
      },
    });
  };

  const onPressDelete = () => {
    // @ts-ignore
    sheetRef?.current?.close();

    if (isLoading || isPostDeleteLoading) return;

    dispatch(
      showModal({
        visible: true,
        text1: 'Delete post',
        text2: 'Are you sure you want to delete this post?',
        buttonText: 'Delete',
        buttonCallback: handleDelete,
        closeModal: closeModal,
      })
    );
  };

  return (
    <BottomSheet
      backdropComponent={renderBackdrop ? Backdrop : undefined}
      enableContentPanningGesture={true}
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      // onChange={handleSheetChanges}
      handleIndicatorStyle={{ backgroundColor: 'black', height: 1.5, width: 80 }}
      style={{
        borderRadius: 25,
        overflow: 'hidden',
        zIndex: 9999999999,
      }}
      enablePanDownToClose
      // index={0}
      // snapPoints={snapPoints}
    >
      <View style={styles.contentContainer}>
        {showDelete ? (
          <View className="items-center">
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('EditPostCaption', {
                  postData: post?.data ? post?.data : post,
                })
              }
              className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
              <Feather name="edit" color={'white'} size={20} />
            </TouchableOpacity>
            <Text className="text-black text-[14px] mt-2">Edit</Text>
          </View>
        ) : null}
        <View className="items-center">
          <TouchableOpacity
            onPress={() => bookmarkPost(postId)}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <FontAwesome name="bookmark" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Save</Text>
        </View>
        <View className="items-center">
          <TouchableOpacity
            onPress={processMedia}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <Feather name="download" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Save video</Text>
        </View>
        <View className="items-center">
          <TouchableOpacity
            onPress={() => openShareModal()}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <Feather name="share" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Share to</Text>
        </View>
        {showDelete ? (
          <View className="items-center">
            <TouchableOpacity
              onPress={onPressDelete}
              className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
              <MaterialCommunityIcons name="delete-outline" color={'white'} size={20} />
            </TouchableOpacity>
            <Text className="text-black text-[14px] mt-2">Delete</Text>
          </View>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    //     alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginTop: 25,
  },
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
  },
});
