import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  Text,
  View,
  Image,
  TextInput,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import Modal from 'react-native-modal';
import { useNavigation } from '@react-navigation/native';
import { toast } from 'sonner-native';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { profileApi } from '../../../services/profile/profile.api';
import { getApiErrorMessage } from '../../../services/client/error';
import { text as themeText } from '../../../theme/text';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { CommentReqBody } from '../types/feedTypes';
import {
  useAddCommentMutation,
  useFetchPostCommentsMutation,
  useLikeCommentMutation,
  useUnlikeCommentMutation,
} from '../../../services/feed/feed.mutation';
import type { AddCommentResponse } from '../../../types/PostActionTypes';
import type { CommentResponse } from '../../../types/CommentTypes';

const quickReactionEmojis = ['👏', '😂', '😁', '🥰', '😳', '😏', '😅', '🥺'];

type NormalizedComment = {
  _id: string;
  user: {
    _id: string;
    userName: string;
    photo: any;
  };
  text: string;
  likes: string[];
  likesCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
  repliesCount: number;
  parent?: string;
  post?: string;
  nestedComments: NormalizedComment[];
};

type Props = {
  visible: boolean;
  setVisible: (value: boolean) => void;
  useTabHeight?: boolean;
  likes: number;
  comments: CommentResponse[] | null;
  postId: string;
  data: NormalizedComment[];
  setData: React.Dispatch<React.SetStateAction<NormalizedComment[]>>;
  commentsCount: number;
  /** Same navigate instance as FeedItem / FeedItemDetailsBar so tab + root routes resolve reliably */
  navigate?: (name: string, params?: object) => void;
};

/** API may return `user` as an ObjectId string or use `id` instead of `_id`. */
const pickCommentAuthorId = (raw: CommentResponse['user'] | string | null | undefined): string => {
  if (raw == null) return '';
  if (typeof raw === 'string') {
    const s = raw.trim();
    return s;
  }
  const o = raw as Record<string, unknown>;
  const id = o._id ?? o.id ?? o.userId;
  if (id != null && String(id).trim()) return String(id).trim();
  return '';
};

const commentUserFromResponse = (comment: CommentResponse): NormalizedComment['user'] => {
  const raw = comment.user as CommentResponse['user'] | string | undefined;
  if (typeof raw === 'string') {
    const id = raw.trim();
    return {
      _id: id,
      userName: (comment as { userName?: string }).userName ?? 'User',
      photo: (comment as { userPhoto?: unknown }).userPhoto ?? null,
    };
  }
  return {
    _id: pickCommentAuthorId(raw),
    userName: raw?.userName ?? 'Someone',
    photo: raw?.photo,
  };
};

const dottedLine = (extraStyles: StyleProp<ViewStyle> = {}) => (
  <View
    style={[
      {
        borderWidth: 1,
        borderColor: '#dcdcdc',
        borderStyle: 'dashed',
        flex: 1,
        marginTop: 5,
      },
      extraStyles,
    ]}
  />
);

function getTimeDifference(dateString: string) {
  const currentDate = new Date();
  const providedDate = new Date(dateString);

  const timeDifferenceInSeconds = Math.floor(
    (currentDate.valueOf() - providedDate.valueOf()) / 1000
  );

  if (timeDifferenceInSeconds < 60) {
    return `${timeDifferenceInSeconds} seconds ago`;
  }

  if (timeDifferenceInSeconds < 3600) {
    const minutes = Math.floor(timeDifferenceInSeconds / 60);
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  if (timeDifferenceInSeconds < 86400) {
    const hours = Math.floor(timeDifferenceInSeconds / 3600);
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }

  if (timeDifferenceInSeconds < 2592000) {
    const days = Math.floor(timeDifferenceInSeconds / 86400);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  if (timeDifferenceInSeconds < 31536000) {
    const months = Math.floor(timeDifferenceInSeconds / 2592000);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = Math.floor(timeDifferenceInSeconds / 31536000);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

const normalizeComment = (comment: CommentResponse): NormalizedComment => {
  return {
    _id: comment._id,
    user: commentUserFromResponse(comment),
    text: comment.text,
    likes: [],
    likesCount: comment.likeDetails?.totalLikes || 0,
    isLiked: comment.likeDetails?.isLiked || false,
    createdAt: comment.createdAt || new Date().toISOString(),
    updatedAt: comment.updatedAt || new Date().toISOString(),
    repliesCount: comment.repliesCount || 0,
    parent: comment.parent ?? undefined,
    nestedComments: comment.nestedComments ? comment.nestedComments.map(normalizeComment) : [],
  };
};

const Commentsui = ({
  visible,
  setVisible,
  comments,
  likes,
  postId: postID,
  data,
  setData,
  commentsCount,
  navigate: navigateProp,
}: Props) => {
  const [selectedComment, setSelectedComment] = useState<NormalizedComment | null>(null);
  const [visibleReplies, setVisibleReplies] = useState<Record<string, boolean>>({});
  const [inp, setInp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const user = useSelector(userSelector);
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const inpRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList<NormalizedComment>>(null);
  /** Prevents double-tap: duplicate navigations and modal staying visible over profile */
  const profileTapLockRef = useRef(false);

  const { height: windowHeight } = useWindowDimensions();

  const onClose = () => {
    profileTapLockRef.current = false;
    setVisible(false);
  };

  const { mutate: addComment } = useAddCommentMutation();
  const { mutate: likeCommentMutation } = useLikeCommentMutation();
  const { mutate: unlikeCommentMutation } = useUnlikeCommentMutation();
  const fetchCommentMutation = useFetchPostCommentsMutation();

  const hasComments = data.length > 0;

  // Sync server comment list into parent state when the query result changes (local adds use setData until refetch).
  useEffect(() => {
    if (comments) {
      const normalizedComments = comments.map(normalizeComment);
      setData(normalizedComments.reverse());
    }
  }, [comments, setData]);

  useEffect(() => {
    if (!visible) {
      setKeyboardVisible(false);
      return;
    }

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const sheetMaxHeight = useMemo(() => {
    if (!hasComments) {
      return keyboardVisible ? windowHeight * 0.42 : windowHeight * 0.34;
    }

    return keyboardVisible ? windowHeight * 0.58 : windowHeight * 0.7;
  }, [hasComments, keyboardVisible, windowHeight]);

  const sheetMinHeight = useMemo(() => {
    if (!hasComments) {
      return windowHeight * 0.22;
    }

    return windowHeight * 0.34;
  }, [hasComments, windowHeight]);

  const updateComment = (
    commentList: NormalizedComment[],
    commentId: string,
    updateFn: (comment: NormalizedComment) => NormalizedComment
  ): NormalizedComment[] => {
    return commentList.map(comment => {
      if (comment._id === commentId) {
        return updateFn(comment);
      }

      if (comment.nestedComments.length > 0) {
        return {
          ...comment,
          nestedComments: updateComment(comment.nestedComments, commentId, updateFn),
        };
      }

      return comment;
    });
  };

  const handleAddComment = () => {
    const trimmedInput = inp.trim();
    if (isLoading || !trimmedInput) return;

    setIsLoading(true);

    const commentReqBody: CommentReqBody = {
      post: postID,
      text: trimmedInput,
      parent: selectedComment ? selectedComment._id : undefined,
    };

    addComment(commentReqBody, {
      onSuccess: (response: AddCommentResponse) => {
        const createdComment = response.data.comment;

        const normalizedComment: NormalizedComment = {
          _id: createdComment._id,
          createdAt: createdComment.createdAt,
          updatedAt: createdComment.updatedAt,
          likes: [],
          likesCount: 0,
          isLiked: false,
          nestedComments: [],
          repliesCount: 0,
          post: createdComment.post,
          text: createdComment.text,
          user: {
            _id: user.user?._id ?? '',
            photo: user.user?.photo,
            userName: user.user?.userName ?? '',
          },
          parent: createdComment.parent ?? undefined,
        };

        if (selectedComment) {
          const updatedCommentsData = updateComment(data, selectedComment._id, comment => ({
            ...comment,
            nestedComments: [...comment.nestedComments, normalizedComment],
            repliesCount: comment.repliesCount + 1,
          }));

          setData(updatedCommentsData);
          setVisibleReplies(prev => ({ ...prev, [selectedComment._id]: true }));
        } else {
          setData(prevData => [...prevData, normalizedComment]);

          requestAnimationFrame(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          });
        }

        setInp('');
        setSelectedComment(null);
        setIsLoading(false);
      },
      onError: error => {
        console.error('Error adding comment:', error);
        setIsLoading(false);
      },
    });
  };

  const handleQuickReaction = (emoji: string) => {
    setInp(current => `${current}${current ? ' ' : ''}${emoji}`.trimStart());
    inpRef.current?.focus();
  };

  const handleViewMore = (parentId: string) => {
    fetchCommentMutation.mutate(
      { postId: postID, parentId },
      {
        onSuccess: response => {
          const fetchedComments = response.data.data;
          const normalizedComments = fetchedComments.map(normalizeComment);

          const updatedData = data.map(comment => {
            if (comment._id === parentId) {
              return {
                ...comment,
                nestedComments: normalizedComments,
                repliesCount: 0,
              };
            }

            return comment;
          });

          setData(updatedData);
          setVisibleReplies(prev => ({ ...prev, [parentId]: true }));
        },
      }
    );
  };

  const handleLikeComment = (comment: NormalizedComment) => {
    const previousData = data;

    const updatedCommentsData = updateComment(data, comment._id, currentComment => ({
      ...currentComment,
      isLiked: !currentComment.isLiked,
      likesCount: currentComment.isLiked
        ? currentComment.likesCount - 1
        : currentComment.likesCount + 1,
    }));

    setData(updatedCommentsData);

    if (!comment.isLiked) {
      likeCommentMutation(comment._id, {
        onError(error) {
          console.error('Error liking comment:', error);
          setData(previousData);
        },
      });
      return;
    }

    unlikeCommentMutation(comment._id, {
      onError(error) {
        console.error('Error unliking comment:', error);
        setData(previousData);
      },
    });
  };

  const currentUserPhotoUri =
    typeof user?.user?.photo === 'string'
      ? user.user.photo
      : getImageLink((user?.user?.photo as any)?.mediaId) || getImageLink();

  const canSubmitComment = Boolean(inp.trim()) && !isLoading;

  const runProfileNavigation = (authorId: string) => {
    const currentId = user?.user?._id;
    const isCurrentUser = Boolean(currentId && authorId === currentId);
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(authorId));
    }
    const target = isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain';
    const nav = navigateProp ?? ((name: string) => navigation.navigate(name));

    Keyboard.dismiss();
    setSelectedComment(null);
    setVisible(false);

    // One microtask so parent `visible` commits before push; still much faster than InteractionManager + rAF
    queueMicrotask(() => {
      nav(target);
    });
  };

  const openCommentAuthorProfile = async (authorId: string, userName?: string) => {
    if (profileTapLockRef.current) return;

    let id = (authorId ?? '').trim();
    if (!id && userName?.trim()) {
      profileTapLockRef.current = true;
      try {
        const res: any = await profileApi.getUserByUsername(userName);
        id = res?.data?.user?.data?._id ?? res?.user?.data?._id ?? '';
      } catch (e) {
        profileTapLockRef.current = false;
        toast.error('Unable to open profile', { description: getApiErrorMessage(e) });
        return;
      }
      if (!id) {
        profileTapLockRef.current = false;
        return;
      }
    } else if (!id) {
      return;
    }

    profileTapLockRef.current = true;
    runProfileNavigation(id);
  };

  const renderComment = (
    item: NormalizedComment,
    showHorizontalDottedLine = false,
    moreNestedReplies = true,
    hideVerticalLine = false
  ) => {
    const isTopLevel = !item.parent;

    return (
      <View key={item._id} className="mb-4 mr-4 flex-row">
        <View style={{ marginRight: 10, alignItems: 'center' }}>
          {showHorizontalDottedLine
            ? dottedLine({
                position: 'absolute',
                top: 10,
                left: -25,
                width: '70%',
              })
            : null}

          <TouchableOpacity
            activeOpacity={item.user._id || item.user.userName ? 0.7 : 1}
            disabled={!item.user._id && !item.user.userName}
            onPress={() => void openCommentAuthorProfile(item.user._id, item.user.userName)}
            accessibilityRole="button"
            accessibilityLabel={`${item.user.userName} profile`}
          >
            <Image
              source={{
                uri:
                  typeof item.user.photo === 'string'
                    ? item.user.photo
                    : getImageLink(item.user.photo?.mediaId) || getImageLink(),
              }}
              resizeMode="cover"
              style={{ width: 34, height: 34, borderRadius: 50 }}
            />
          </TouchableOpacity>

          {!isTopLevel && !hideVerticalLine ? dottedLine() : null}
        </View>

        <View className="flex-1 items-start">
          <View className="flex-row items-center flex-wrap">
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!item.user._id && !item.user.userName}
              onPress={() => void openCommentAuthorProfile(item.user._id, item.user.userName)}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            >
              <Text className={themeText({ type: 'm16', class: 'mr-1 text-black font-bold' })}>
                {item.user.userName}
              </Text>
            </TouchableOpacity>
            <Text className={themeText({ type: 'r12', class: 'text-gray-500' })}>
              {' '}
              {getTimeDifference(item.createdAt)}
            </Text>
          </View>

          <Text className={themeText({ type: 'r16', class: 'text-black' })}>{item.text}</Text>

          <View
            className="mt-2 flex-row items-center"
            style={{ marginBottom: !isTopLevel ? 15 : 0 }}
          >
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => handleLikeComment(item)}
            >
              <Ionicons name={item.isLiked ? 'heart' : 'heart-outline'} color="#dd191d" size={16} />
              <Text className={themeText({ type: 'r16', class: 'font-Bold text-black' })}>
                {' '}
                {item.likesCount}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setSelectedComment(item);
                requestAnimationFrame(() => {
                  inpRef.current?.focus();
                });
              }}
            >
              <Text className={themeText({ type: 'r14', class: 'text-gray-500' })}>
                {'  '} Reply
              </Text>
            </TouchableOpacity>
          </View>

          <View className={!moreNestedReplies ? 'left-[-45px]' : ''}>
            {item.nestedComments.map(subItem => renderComment(subItem, true, false, true))}
          </View>

          {item.repliesCount > 0 && !visibleReplies[item._id] ? (
            <TouchableOpacity
              onPress={() => handleViewMore(item._id)}
              activeOpacity={0.7}
              className="mt-1 w-full items-center justify-center rounded-lg bg-gray-200 px-4 py-1.5"
            >
              <Text className={themeText({ type: 'r14', class: 'text-blue-600' })}>
                View Replies
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  };

  const renderItem: ListRenderItem<NormalizedComment> = ({ item }) => renderComment(item);

  const listHeader = useMemo(
    () => (
      <View
        className="mb-5 flex-row justify-between"
        style={{
          borderBottomWidth: 2,
          borderColor: '#f0ece6',
          paddingBottom: 10,
          paddingHorizontal: 5,
        }}
      >
        <View className="flex-row gap-1">
          <Image
            source={{
              uri: 'https://wordynerdbird.files.wordpress.com/2019/06/facebook-circle-heart-love-png-4.png',
            }}
            resizeMode="contain"
            style={{ width: 20, height: 20 }}
          />
          <Text className="text-black">{likes}</Text>
        </View>

        <View className="flex-row gap-1">
          <Text className="text-black">
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </Text>
        </View>
      </View>
    ),
    [likes, commentsCount]
  );

  const listEmpty = useMemo(
    () => (
      <View className="items-center justify-center px-6 py-8">
        <Text className={themeText({ type: 'm16', class: 'text-center text-black font-bold' })}>
          No comments yet
        </Text>
        <Text className={themeText({ type: 'r14', class: 'mt-1 text-center text-gray-500' })}>
          Be the first one to say something.
        </Text>
      </View>
    ),
    []
  );

  return (
    <Modal
      isVisible={visible}
      onModalShow={() => {
        profileTapLockRef.current = false;
      }}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.35}
      hideModalContentWhileAnimating
      propagateSwipe
      animationInTiming={220}
      animationOutTiming={160}
      backdropTransitionInTiming={220}
      backdropTransitionOutTiming={120}
      style={{
        justifyContent: 'flex-end',
        margin: 0,
      }}
      useNativeDriver={false}
    >
      <KeyboardAvoidingView
        behavior={'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View
          className="px-4 pt-4"
          style={{
            backgroundColor: '#f7f4ef',
            maxHeight: sheetMaxHeight,
            minHeight: sheetMinHeight,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <FlatList
            ref={flatListRef}
            data={data}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
            style={{
              flexGrow: 0,
              flexShrink: 1,
              backgroundColor: 'transparent',
            }}
            contentContainerStyle={{
              paddingBottom: 12,
              flexGrow: hasComments ? 0 : 1,
            }}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={listEmpty}
          />

          <View
            className="pb-2 pt-3"
            style={{
              backgroundColor: '#f7f4ef',
              borderTopWidth: 1,
              borderTopColor: '#efe8de',
            }}
          >
            {selectedComment ? (
              <View className="mb-2 flex-row items-center rounded-xl bg-[#efefef] px-3 py-2">
                <Image
                  source={{
                    uri:
                      typeof selectedComment.user.photo === 'string'
                        ? selectedComment.user.photo
                        : getImageLink(selectedComment.user.photo?.mediaId ?? '') || getImageLink(),
                  }}
                  resizeMode="cover"
                  style={{
                    width: 25,
                    height: 25,
                    borderRadius: 50,
                    marginRight: 10,
                  }}
                />

                <Text className="flex-1 text-[#8f8f8f]">
                  Replying to {selectedComment.user.userName}
                </Text>

                <TouchableOpacity onPress={() => setSelectedComment(null)}>
                  <Ionicons name="close" size={17} color="black" />
                </TouchableOpacity>
              </View>
            ) : null}

            <View className="rounded-[26px] bg-white pt-2">
              <FlatList
                data={quickReactionEmojis}
                keyExtractor={item => item}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                contentContainerStyle={{
                  paddingHorizontal: 8,
                  paddingBottom: 12,
                  alignItems: 'center',
                }}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handleQuickReaction(item)}
                    className="mr-[14px] h-[30px] w-[30px] items-center justify-center"
                  >
                    <Text style={{ fontSize: 24 }}>{item}</Text>
                  </Pressable>
                )}
              />

              <View className="flex-row items-end px-2 pb-2">
                <Image
                  source={{ uri: currentUserPhotoUri }}
                  resizeMode="cover"
                  className="mr-3 h-[40px] w-[40px] rounded-full"
                />

                <View
                  className="flex-1 flex-row items-end rounded-[30px] border bg-white pl-[16px] pr-[8px]"
                  style={{
                    borderColor: '#d9d6d1',
                    minHeight: 48,
                    paddingVertical: 6,
                  }}
                >
                  <TextInput
                    ref={inpRef}
                    value={inp}
                    onChangeText={setInp}
                    placeholder="Add your comment"
                    placeholderTextColor="#8f8f8f"
                    multiline
                    textAlignVertical="top"
                    className="flex-1 text-[16px] text-black"
                    style={{
                      minHeight: 22,
                      maxHeight: 66,
                      lineHeight: 22,
                      paddingTop: 8,
                      paddingBottom: 8,
                      includeFontPadding: false,
                    }}
                  />

                  {isLoading ? (
                    <View
                      className="ml-2 h-[40px] w-[40px] items-center justify-center rounded-full"
                      style={{ backgroundColor: '#eeb873' }}
                    >
                      <ActivityIndicator size="small" color="#fff" />
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={handleAddComment}
                      activeOpacity={canSubmitComment ? 0.85 : 1}
                      disabled={!canSubmitComment}
                      className="ml-2 h-[40px] w-[40px] items-center justify-center rounded-full"
                      style={{
                        backgroundColor: canSubmitComment ? '#eeb873' : '#f2e5d2',
                      }}
                    >
                      <Ionicons name="arrow-up" color="#ffffff" size={20} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export { normalizeComment };
export default Commentsui;
