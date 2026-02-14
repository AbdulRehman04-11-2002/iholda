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
import * as Permissions from 'react-native-permissions';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { useDeleteUserPostMutation } from '../../../services/feed/feed.mutation';
import { useDeleteMetMutation } from '../../../services/met/met.mutation';
import { useDownloadPostMutation } from '../../../services/feed/feed.mutation';
import { createPostShareMessage } from '../../../utils/deepLinks';
import { useBookmarkState } from '../context/BookmarkStateContext';

interface Props {
  isVisible: boolean;
  onClose: () => void;
  post: any;
  postId: string;
  callback?: () => void;
  showDelete: boolean;
  openShareModal?: () => void;
  bookmarkPost: (postId: string, isBookmarked: boolean) => void;
}

export default function PostOptionsBottom({
  isVisible,
  onClose,
  post = {},
  postId,
  callback,
  showDelete,
  openShareModal,
  bookmarkPost,
}: Props) {
  const { mutate: deleteMet, isPending: isLoading } = useDeleteMetMutation();
  const { mutate: deletePost, isPending: isPostDeleteLoading } = useDeleteUserPostMutation();
  const downloadPostMutation = useDownloadPostMutation();
  const dispatch = useDispatch();
  const navigation: any = useNavigation();
  const { name: screen } = useRoute();
  const [isDownloading, setIsDownloading] = React.useState(false);

  const postData = post ?? {};
  const media = Array.isArray(postData?.media) ? postData.media : [];
  const met = postData?.met;
  const metId: string = typeof met === 'string' ? met : met?._id ?? '';
  
  // Use global bookmark state
  const { bookmarkState } = useBookmarkState(postId);
  
  // Get bookmark status from global state
  const isBookmarked = bookmarkState?.isBookmarked ?? false;
  const bookmarkCountValue = bookmarkState?.bookmarkCount ?? 0;

  const sharePostExternally = async () => {
    if (!postId) {
      toast.error('Unable to share post.');
      return;
    }

    try {
      const result = await Share.share({
        message: createPostShareMessage({ postId }),
      });
      
      // Handle the result properly on iOS
      if (result.action === Share.sharedAction) {
        // Content was shared
        if (result.activityType) {
          // Shared with specific activity type
        }
      } else if (result.action === Share.dismissedAction) {
        // Share sheet was dismissed
      }
    } catch (error: any) {
      // Only show error if it's an actual error, not a cancellation
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('External share error:', error);
        toast.error('Share failed', { description: error?.message });
      }
    }
  };

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
  };

  const isHttpUrl = (value: unknown): value is string =>
    typeof value === 'string' && /^https?:\/\//i.test(value);

  const toPrivateIosPath = (absolutePath: string) => {
    if (Platform.OS !== 'ios') return absolutePath;
    if (absolutePath.startsWith('/private/')) return absolutePath;
    if (absolutePath.startsWith('/var/')) return `/private${absolutePath}`;
    return absolutePath;
  };

  const toFileUri = (absolutePath: string) => {
    const normalized = toPrivateIosPath(absolutePath);
    return normalized.startsWith('file://') ? normalized : `file://${normalized}`;
  };

  const withoutQuery = (url: string) => url.split('?')[0]?.split('#')[0] ?? url;

  const headerValue = (headers: Record<string, string> | undefined, key: string) => {
    if (!headers) return '';
    const lowerKey = key.toLowerCase();
    const matchedKey = Object.keys(headers).find(headerKey => headerKey.toLowerCase() === lowerKey);
    return matchedKey ? String(headers[matchedKey] ?? '') : '';
  };

  const cloudflareStreamManifestToDownloadUrl = (manifestUrl: string) => {
    const cleaned = withoutQuery(manifestUrl);
    if (cleaned.includes('/manifest/') && cleaned.endsWith('/video.m3u8')) {
      return cleaned.replace('/manifest/video.m3u8', '/downloads/default.mp4');
    }
    return manifestUrl;
  };

  const resolveMediaDownloadUrl = (mediaItem: any): { type: 'photo' | 'video'; url: string } => {
    const mediaType: string = String(mediaItem?.mediaType ?? '');
    const type: 'photo' | 'video' = mediaType.includes('video') ? 'video' : 'photo';
    const mediaId: string = String(mediaItem?.mediaId ?? '');

    if (!mediaId) return { type, url: '' };

    if (isHttpUrl(mediaId)) {
      if (type === 'video') {
        const url = cloudflareStreamManifestToDownloadUrl(mediaId);
        if (withoutQuery(url).toLowerCase().endsWith('.m3u8')) return { type, url: '' };
        return { type, url };
      }
      return { type, url: mediaId };
    }

    if (type === 'video') {
      const manifest = getVideoLink(mediaId);
      const url = cloudflareStreamManifestToDownloadUrl(manifest);
      if (withoutQuery(url).toLowerCase().endsWith('.m3u8')) return { type, url: '' };
      return { type, url };
    }
    return { type, url: getImageLink(mediaId) };
  };

  const guessExtension = (url: string, type: 'photo' | 'video') => {
    const cleaned = withoutQuery(url);
    const last = cleaned.split('/').pop() ?? '';
    const match = last.match(/\.([a-z0-9]+)$/i);
    const ext = (match?.[1] ?? '').toLowerCase();
    if (type === 'video') return ext || 'mp4';
    if (['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'].includes(ext)) return ext;
    return 'jpg';
  };

  const extensionFromContentType = (value: string, type: 'photo' | 'video') => {
    const contentType = value.split(';')[0]?.trim().toLowerCase();
    if (!contentType) return '';

    if (type === 'photo') {
      if (contentType === 'image/jpeg' || contentType === 'image/jpg') return 'jpg';
      if (contentType === 'image/png') return 'png';
      if (contentType === 'image/webp') return 'webp';
      if (contentType === 'image/heic') return 'heic';
      if (contentType === 'image/heif') return 'heif';
      if (contentType === 'image/gif') return 'gif';
      return '';
    }

    if (contentType === 'video/quicktime') return 'mov';
    if (contentType === 'video/mp4') return 'mp4';
    if (contentType === 'video/x-m4v') return 'm4v';
    return '';
  };

  const resolveSaveCandidates = (absolutePath: string) => {
    const candidates = new Set<string>();
    const normalizedPrivate = toPrivateIosPath(absolutePath);
    const normalizedVar = normalizedPrivate.replace(/^\/private\/var\//, '/var/');

    candidates.add(toFileUri(normalizedPrivate));
    candidates.add(toFileUri(absolutePath));

    if (normalizedVar !== normalizedPrivate) {
      candidates.add(toFileUri(normalizedVar));
    }

    return Array.from(candidates);
  };

  const saveToCameraRoll = async (absolutePath: string, type: 'photo' | 'video') => {
    const candidates = Platform.OS === 'ios' ? resolveSaveCandidates(absolutePath) : [toFileUri(absolutePath)];
    let lastError: any;

    for (const candidate of candidates) {
      try {
        await CameraRoll.saveAsset(candidate, { type });
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError ?? new Error('Failed to save media to camera roll');
  };

  const downloadToCache = async ({
    fromUrl,
    basename,
    fallbackExt,
    type,
  }: {
    fromUrl: string;
    basename: string;
    fallbackExt: string;
    type: 'photo' | 'video';
  }) => {
    const tempFile = `${RNFS.CachesDirectoryPath}/${basename}.tmp`;
    const res = await RNFS.downloadFile({ fromUrl, toFile: tempFile }).promise;
    if (res?.statusCode && res.statusCode >= 400) {
      throw new Error(`Download failed (${res.statusCode})`);
    }

    const responseContentType =
      headerValue((res?.headers as Record<string, string> | undefined) ?? undefined, 'content-type') ?? '';
    const extFromHeader = extensionFromContentType(responseContentType, type);
    const finalExt = extFromHeader || fallbackExt;
    const finalFile = `${RNFS.CachesDirectoryPath}/${basename}.${finalExt}`;

    if (finalFile !== tempFile) {
      await RNFS.moveFile(tempFile, finalFile);
    }

    const stat = await RNFS.stat(finalFile);
    if (!stat?.size || Number(stat.size) <= 0) {
      throw new Error('Downloaded file is empty');
    }

    return finalFile;
  };

  const processMedia = async () => {
    if (isDownloading) return;
    if (!postId) {
      toast.error('Unable to download', { description: 'Missing post id.' });
      return;
    }
    if (!Array.isArray(media) || media.length === 0) {
      toast.info('No media to download', { description: 'This post has no media.' });
      return;
    }

    setIsDownloading(true);
    toast.info('Downloading media', { description: 'Saving to your camera roll…' });

    try {
      const permissionOk = await (async () => {
        if (Platform.OS === 'ios') {
          const iosPermissions = Permissions.PERMISSIONS.IOS as Record<string, string | undefined>;
          const perm = iosPermissions.PHOTO_LIBRARY_ADD_ONLY ?? iosPermissions.PHOTO_LIBRARY ?? '';
          if (!perm) return false;
          const status = await Permissions.check(perm);
          if (status === 'granted' || status === 'limited') return true;
          const requested = await Permissions.request(perm);
          return requested === 'granted' || requested === 'limited';
        }

        const sdk = typeof Platform.Version === 'number' ? Platform.Version : 0;
        // On Android 10+ (API 29+) CameraRoll saves via MediaStore and typically doesn't require
        // legacy storage permissions. On API <= 28, WRITE_EXTERNAL_STORAGE is needed.
        if (sdk >= 29) return true;

        const perm = Permissions.PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
        const status = await Permissions.check(perm);
        if (status === 'granted') return true;
        const requested = await Permissions.request(perm);
        return requested === 'granted';
      })();

      if (!permissionOk) {
        toast.error('Permission required', {
          description: 'Please allow photo library access to save media.',
        });
        return;
      }

      const apiResponse = await downloadPostMutation.mutateAsync({ postId });
      if (apiResponse?.statusCode && apiResponse.statusCode !== 200) {
        toast.error('Download not available', {
          description: `Server responded with status ${apiResponse.statusCode}.`,
        });
        return;
      }

      for (let index = 0; index < media.length; index++) {
        const mediaItem = media[index];
        const { type, url } = resolveMediaDownloadUrl(mediaItem);
        if (!url) {
          toast.error(`Skipped media ${index + 1}`, {
            description: type === 'video' ? 'Unsupported video URL.' : 'Missing media URL.',
          });
          continue;
        }

        const ext = guessExtension(url, type);
        const basename = `iHolda_${postId}_${index + 1}_${Date.now()}`;
        let downloadedPath = '';

        try {
          downloadedPath = await downloadToCache({
            fromUrl: url,
            basename,
            fallbackExt: ext,
            type,
          });
          await saveToCameraRoll(downloadedPath, type);

          toast.success(`Saved ${index + 1} of ${media.length}`);
        } catch (error: any) {
          console.error(`Failed downloading media ${index + 1}:`, error);
          toast.error(`Failed to save ${index + 1} of ${media.length}`, {
            description: error?.message ?? 'Unknown error',
          });
        } finally {
          if (downloadedPath) {
            try {
              await RNFS.unlink(downloadedPath);
            } catch {}
          }
        }
      }

      toast.success('Download complete', { description: 'Saved to your camera roll.' });
    } catch (error: any) {
      console.error('processMedia failed:', error);
      toast.error('Download failed', { description: error?.message ?? 'Unknown error' });
    } finally {
      setIsDownloading(false);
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
                      postData: postData,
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
                  bookmarkPost(postId, isBookmarked);
                  // Don't close modal - let user continue interacting
                }}
                className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
              >
                <FontAwesome name={isBookmarked ? 'bookmark' : 'bookmark-o'} color={'white'} size={20} />
              </TouchableOpacity>
              <Text className="text-black text-[14px] mt-2">{isBookmarked ? 'Saved' : 'Save'}</Text>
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
                onPress={async () => {
                  await sharePostExternally();
                  onClose();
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
            {!showDelete ? (
              <View className="items-center">
                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    navigation.navigate('ReportScreen', { postId });
                  }}
                  className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12"
                >
                  <MaterialCommunityIcons name="flag-outline" color={'white'} size={20} />
                </TouchableOpacity>
                <Text className="text-black text-[14px] mt-2">Report</Text>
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
