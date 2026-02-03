import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Platform, Share } from 'react-native';
import Modal from 'react-native-modal';
import { toast } from 'sonner-native';
import { useDispatch } from 'react-redux';
import { modalInitialState, showModal } from '../../../store/modal/modalSlice';
import { useNavigation, useRoute } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { useDeleteUserPostMutation } from '../../../services/feed/feed.mutation';
import { useDeleteMetMutation } from '../../../services/met/met.mutation';
import { feedApi } from '../../../services';
import { createPostShareMessage } from '../../../utils/deepLinks';

interface Props {
  isVisible: boolean;
  onClose: () => void;
  post: any;
  callback?: () => void;
  showDelete: boolean;
  openShareModal?: () => void;
  bookmarkPost: (postId: string) => void;
}

export default function PostOptionsBottom({
  isVisible,
  onClose,
  post = {},
  callback,
  showDelete,
  openShareModal,
  bookmarkPost,
}: Props) {
  const { mutate: deleteMet, isPending: isLoading } = useDeleteMetMutation();
  const { mutate: deletePost, isPending: isPostDeleteLoading } = useDeleteUserPostMutation();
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

  const sharePostExternally = async () => {
    const effectivePostId =
      post?.data?._id ??
      post?.bookmark?.post?._id ??
      post?.bookmark?._id ??
      post?.post?._id ??
      postId;

    if (!effectivePostId) {
      toast.error('Unable to share post.');
      return;
    }

    try {
      await Share.share({
        message: createPostShareMessage({ postId: effectivePostId }),
      });
    } catch (error) {
      console.log('External share error:', error);
    }
  };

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
      toast.info('Downloading Media', {
        description: 'Please wait until all media is downloaded.',
      });

      const mediaToBeDownload = media;

      try {
        const apiResponse = await feedApi.downloadPost({ postId });
        if (apiResponse.statusCode !== 200) {
          toast.error('Failed to prepare download', {
            description: 'Server responded with an error: ' + apiResponse.statusCode,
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
              }
              toast.success(`Media ${index + 1} of ${media.length} downloaded successfully`);
            } catch (error: any) {
              console.error(`Failed to process media item ${index + 1}:`, error);
              toast.error(`Error processing media ${index + 1}`, {
                description: error.message,
              });
            }
          })
        );

        toast.success('Media downloaded successfully', {
          description: 'All media has been successfully processed and downloaded.',
        });
      } catch (error: any) {
        toast.error('API call failed', {
          description: 'Failed to download post information: ' + error.message,
        });
      }
    } else {
      toast.info('No media to process', { description: 'The media array is empty.' });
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
        toast.error('Something went wrong');
        closeModal();
      },
    });
  };

  const onPressDelete = () => {
    onClose();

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
    <>
      <Modal
        isVisible={isVisible}
        onBackdropPress={onClose}
        onBackButtonPress={onClose}
        onSwipeComplete={onClose}
        swipeDirection={['down']}
        style={styles.modal}
      >
        <View style={styles.modalContent}>
          <View style={styles.grabber} />
          <View style={styles.contentContainer}>
            {showDelete ? (
              <View className="items-center">
                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    navigation.navigate('EditPostCaption', {
                      postData: post?.data ? post?.data : post,
                    });
                  }}
                  className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
                >
                  <Feather name="edit" color={'white'} size={20} />
                </TouchableOpacity>
                <Text className="text-black text-[14px] mt-2">Edit</Text>
              </View>
            ) : null}
            <View className="items-center">
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  bookmarkPost(postId);
                }}
                className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
              >
                <FontAwesome name="bookmark" color={'white'} size={20} />
              </TouchableOpacity>
              <Text className="text-black text-[14px] mt-2">Save</Text>
            </View>
            <View className="items-center">
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  processMedia();
                }}
                className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
              >
                <Feather name="download" color={'white'} size={20} />
              </TouchableOpacity>
              <Text className="text-black text-[14px] mt-2">Save video</Text>
            </View>
            <View className="items-center">
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  void sharePostExternally();
                }}
                className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
              >
                <Feather name="share" color={'white'} size={20} />
              </TouchableOpacity>
            <Text className="text-black text-[14px] mt-2">Share to</Text>
          </View>
            {showDelete ? (
              <View className="items-center">
                <TouchableOpacity
                  onPress={onPressDelete}
                  className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
                >
                  <MaterialCommunityIcons name="delete-outline" color={'white'} size={20} />
                </TouchableOpacity>
                <Text className="text-black text-[14px] mt-2">Delete</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  grabber: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
  },
});
