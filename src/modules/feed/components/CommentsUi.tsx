import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
  Image,
  ScrollView,
  TextInput,
  ViewStyle,
  StyleProp,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text as themeText } from '../../../theme/text';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { Comment, CommentReqBody, CommentsData } from '../types/feedTypes';
import { useMutation } from '@tanstack/react-query';
import socketService from '../../../services/Socket';
import { useKeyboard } from '../../../hooks/useKeyboard';
import { feedApi } from '../../../api/feed/feed.api';

// Updated Comment type to match new API response
type CommentResponse = {
  _id: string;
  user: {
    userName: string;
    firstName: string | null;
    lastName: string | null;
    photo: any | null;
  };
  text: string;
  likeDetails: {
    totalLikes: number;
    isLiked: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
  repliesCount: number;
  parent?: string;
  nestedComments?: CommentResponse[];
};

// Internal format for comments
type NormalizedComment = {
  _id: string;
  user: {
    _id?: string;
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
  setData: any;
  commentsCount: number;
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
  } else if (timeDifferenceInSeconds < 3600) {
    const minutes = Math.floor(timeDifferenceInSeconds / 60);
    return `${minutes} minutes ago`;
  } else if (timeDifferenceInSeconds < 86400) {
    const hours = Math.floor(timeDifferenceInSeconds / 3600);
    return `${hours} hours ago`;
  } else if (timeDifferenceInSeconds < 2592000) {
    const days = Math.floor(timeDifferenceInSeconds / 86400);
    return `${days} days ago`;
  } else if (timeDifferenceInSeconds < 31536000) {
    const months = Math.floor(timeDifferenceInSeconds / 2592000);
    return `${months} month ago`;
  } else {
    const years = Math.floor(timeDifferenceInSeconds / 31536000);
    return `${years} year ago`;
  }
}

const countTotalComments = (comments: NormalizedComment[]): number => {
  return comments.reduce((total, comment) => {
    // Count this comment
    let commentCount = 1;
    
    // Add all nested comments
    if (comment.nestedComments && comment.nestedComments.length > 0) {
      commentCount += countTotalComments(comment.nestedComments);
    }
    
    return total + commentCount;
  }, 0);
};


// Helper to convert API response format to internal format
const normalizeComment = (comment: CommentResponse): NormalizedComment => {
  return {
    _id: comment._id,
    user: {
      _id: '', // User ID is not included in the response
      userName: comment.user.userName,
      photo: comment.user.photo,
    },
    text: comment.text,
    likes: [], // We don't have actual like IDs in the new response
    likesCount: comment.likeDetails?.totalLikes || 0,
    isLiked: comment.likeDetails?.isLiked || false,
    createdAt: comment.createdAt || new Date().toISOString(),
    updatedAt: comment.updatedAt || new Date().toISOString(),
    repliesCount: comment.repliesCount || 0,
    parent: comment.parent,
    nestedComments: comment.nestedComments ? comment.nestedComments.map(normalizeComment) : [],
  };
};

const Commentsui = ({
  visible,
  setVisible,
  comments,
  useTabHeight = true,
  likes,
  postId: postID,
  data,
  setData,
  commentsCount,
}: Props) => {
  const onClose = () => setVisible(false);
  const [selectedComment, setSelectedComment] = useState<NormalizedComment | null>(null);
  const tabBarHeight = useTabHeight ? useBottomTabBarHeight() : 0;
  const [visibleReplies, setVisibleReplies] = useState({});
  const [inp, setInp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [_scrollToBottomY, set_scrollToBottomY] = useState(0);
  const user = useSelector(userSelector);
  const inpRef = useRef<TextInput>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const keyboard = useKeyboard();

  // Add comment mutation
  const { mutate: addComment } = useMutation({ mutationFn: feedApi.addComment });
  
  // Like comment mutation
  const { mutate: likeCommentMutation } = useMutation({ mutationFn: feedApi.likeComment });
  const { mutate: unlikeCommentMutation } = useMutation({ mutationFn: feedApi.unlikeComment });
  
  // Fetch nested comments mutation
  const { mutate: fetchComment } = useMutation({
    mutationFn: feedApi.getPostComments,
    onSuccess: (response, variables) => {
      // Extract comments from response data
      const fetchedComments = response.data.data;
      
      // Normalize the fetched comments
      const normalizedComments = fetchedComments.map(normalizeComment);
      
      // Update the data with nested comments
      const updatedData = data.map(comment => {
        if (comment._id === variables.parentId) {
          return {
            ...comment,
            nestedComments: normalizedComments,
            repliesCount: 0, // Reset reply count as we've loaded all replies
          };
        }
        return comment;
      });
      
      setData(updatedData);
      setVisibleReplies(prev => ({ ...prev, [variables.parentId]: true }));
    },
  });

  // Initialize data from comments prop
  useEffect(() => {
    if (comments) {
      const normalizedComments = comments.map(normalizeComment);
      setData(normalizedComments.reverse());
    }
  }, [comments]);

  // Update a comment in the data tree
  const updateComment = (
    commentList: NormalizedComment[],
    commentId: string,
    updateFn: (comment: NormalizedComment) => NormalizedComment
  ): NormalizedComment[] => {
    return commentList.map(comment => {
      if (comment._id === commentId) {
        return updateFn(comment);
      }
      
      if (comment.nestedComments && comment.nestedComments.length > 0) {
        return {
          ...comment,
          nestedComments: updateComment(comment.nestedComments, commentId, updateFn),
        };
      }

      return comment;
    });
  };

  // Handle adding a new comment
  const handleAddComment = () => {
    if (isLoading || !inp) return;
    setIsLoading(true);

    const commentReqBody: CommentReqBody = {
      post: postID,
      text: inp,
      parent: selectedComment ? selectedComment._id : undefined,
    };
    
    addComment(commentReqBody, {
      onSuccess: response => {
        const createdComment = response.data.comment;
        
        // Create normalized comment from response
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
          parent: createdComment.parent,
        };

        if (selectedComment) {
          // Add comment as a reply to selected comment
          const updatedCommentsData = updateComment(
            data, 
            selectedComment._id,
            comment => ({
              ...comment,
              nestedComments: [...comment.nestedComments, normalizedComment],
              repliesCount: comment.repliesCount + 1
            })
          );
          
          setData(updatedCommentsData);
          setVisibleReplies(prev => ({ ...prev, [selectedComment._id]: true }));
        } else {
          // Add comment to the root level
          setData(prevData => [...prevData, normalizedComment]);
          scrollViewRef.current?.scrollTo({
            x: 0,
            y: _scrollToBottomY,
            animated: true,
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

  // Handle viewing more replies for a comment
  const handleViewMore = parentId => {
    fetchComment({ postId: postID, parentId });
  };

  // Handle liking a comment
  const handleLikeComment = (comment: NormalizedComment) => {
    // Update UI optimistically
    const updatedCommentsData = updateComment(
      data, 
      comment._id,
      c => ({
        ...c,
        isLiked: !c.isLiked,
        likesCount: c.isLiked ? c.likesCount - 1 : c.likesCount + 1
      })
    );
    
    setData(updatedCommentsData);
  
    // Call the appropriate API based on current like status
    if (!comment.isLiked) {
      likeCommentMutation(comment._id, {
        onSuccess() {
          console.log('Comment liked successfully');
        },
        onError(error) {
          console.error('Error liking comment:', error);
          // Revert UI change on error
          setData(data);
        }
      });
    } else {
      unlikeCommentMutation(comment._id, {
        onSuccess() {
          console.log('Comment unliked successfully');
        },
        onError(error) {
          console.error('Error unliking comment:', error);
          // Revert UI change on error
          setData(data);
        }
      });
    }
  };

  // Render a comment
  const renderComment = (
    item: NormalizedComment,
    showHorizontalDottedLine = false,
    moreNestedReplys = true,
    notShowVerticalLine = false
  ) => {
    const isReply = !item?.parent;
    
    return (
      <View key={item._id} className="flex-row mb-4 mr-4">
        <View style={{ marginRight: 10, alignItems: 'center' }}>
          {showHorizontalDottedLine
            ? dottedLine({
                position: 'absolute',
                top: 10,
                left: -25,
                width: '70%',
              })
            : null}
          <Image
            source={{
              uri: item.user.photo ?? '',
            }}
            resizeMode="cover"
            style={{ width: 34, height: 34, borderRadius: 50 }}
          />

          {isReply && !notShowVerticalLine ? dottedLine() : null}
        </View>
        <View className="items-start">
          <View className="flex-row items-center">
            <Text className={themeText({ type: 'm16', class: 'text-black font-bold mr-1' })}>
              {item.user.userName}
            </Text>
            <Text className={themeText({ type: 'r12', class: 'text-gray-500' })}>
              {' '}
              {getTimeDifference(item.createdAt).replace('-', '')}
            </Text>
          </View>
          <Text className={themeText({ type: 'r16', class: 'text-black' })}>{item.text}</Text>
          <View className="flex-row mt-2 items-center" style={{ marginBottom: isReply ? 15 : 0 }}>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => handleLikeComment(item)}>
              <Ionicons 
                name={item.isLiked ? 'heart' : 'heart-outline'} 
                color={'#dd191d'} 
                size={16} 
              />
              <Text className={themeText({ type: 'r16', class: 'font-Bold text-black' })}>
                {' '}
                {item.likesCount}
              </Text>
            </TouchableOpacity>
            {isReply && (
              <TouchableOpacity
                onPress={() => {
                  inpRef?.current?.focus();
                  setSelectedComment(item);
                }}>
                <Text className={themeText({ type: 'r14', class: 'text-gray-500' })}>
                  {'  '} Reply
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <View className={!moreNestedReplys ? 'left-[-45px]' : ''}>
            {item.nestedComments.map(subItem => renderComment(subItem, true, false, true))}
          </View>
          {item.repliesCount > 0 && !visibleReplies[item._id] && (
            <TouchableOpacity
              onPress={() => handleViewMore(item._id)}
              activeOpacity={0.7}
              className="bg-gray-200 py-1.5 px-4 rounded-lg mt-1 w-full items-center justify-center">
              <Text className={themeText({ type: 'r14', class: 'text-blue-600' })}>
                View Replies
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          }}
        />
      </TouchableWithoutFeedback>
      <View
        className="flex-1"
        style={{
          marginBottom:
            Platform.OS === 'android'
              ? !useTabHeight
                ? 0
                : tabBarHeight - 16
              : keyboard.isKeyboardVisible
              ? keyboard.keyboardHeight
              : !useTabHeight
              ? 0
              : tabBarHeight - 16,
        }}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={{ flex: 1 }} />
        </TouchableWithoutFeedback>

        <Animated.View className="p-4 bg-white mb-2 w-full rounded" entering={SlideInDown}>
          <View
            className="flex-row justify-between w-full mb-6"
            style={{
              borderBottomWidth: 2,
              borderColor: '#f9f9f9',
              paddingBottom: 10,
              paddingHorizontal: 5,
            }}>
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
          <ScrollView
            ref={scrollViewRef}
            onContentSizeChange={(_, contentHeight) => set_scrollToBottomY(contentHeight)}
            keyboardShouldPersistTaps={'always'}
            style={{ maxHeight: 350 }}>
            {data.map(item => renderComment(item))}
          </ScrollView>
          <View className="mt-5">
            {selectedComment ? (
              <View className="bg-[#efefef] flex-row w-full py-2 px-3 items-center mb-2 rounded">
                <Image
                  source={{
                    uri: getImageLink(selectedComment?.user?.photo?.mediaId ?? ''),
                  }}
                  resizeMode="cover"
                  style={{
                    width: 25,
                    height: 25,
                    borderRadius: 50,
                    marginRight: 10,
                  }}
                />

                <Text className="text-[lightgrey] flex-1">
                  Replying to {selectedComment.user.userName}
                </Text>

                <TouchableOpacity onPress={() => setSelectedComment(null)}>
                  <Ionicons name="close" size={17} color="black" />
                </TouchableOpacity>
              </View>
            ) : null}
            <View className="flex-row items-center">
              <Image
                source={{
                  uri: user?.user?.photo,
                }}
                resizeMode="cover"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 50,
                  marginRight: 10,
                }}
              />
              <View className="bg-[#f8f8f8] py-1 px-3 rounded-md flex-1 border-[#f0f0f0] border flex-row items-center justify-between">
                <TextInput
                  value={inp}
                  onChangeText={setInp}
                  placeholderTextColor={'black'}
                  ref={inpRef}
                  placeholder="Write a comment"
                  className="flex-1 text-black"
                />
                {isLoading ? (
                  <ActivityIndicator size="small" color="black" />
                ) : (
                  <Ionicons onPress={handleAddComment} name="send" color={'#1236f3'} size={19} />
                )}
              </View>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default Commentsui;
