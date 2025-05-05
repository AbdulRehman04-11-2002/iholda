import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import socketService from '../../../services/Socket';
import { addMessage, resetUnreadMessages } from '../../../store/chat/chatSlice';
import { format, parseISO } from 'date-fns';
import { progressState } from '../../../store/chat/chatProgressSlice';
import CircularProgress from 'react-native-circular-progress-indicator';

const Chat = React.memo(({ reelId, userName }: any) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { messages, isLoading } = useSelector(state => state.chat);
  const selectedUserData = useSelector(state => state.ui.selectedUserData);
  const loggedInUserData = useSelector(selectUser);
  const reversedMessages = useMemo(() => messages.data.slice().reverse(), [messages.data]);
  const chatProgress = useSelector((state: any) => state.chatProgress);
  
  // Use useMemo to prevent unnecessary recalculations
  const isUploading = useMemo(() => 
    chatProgress.some(
      progress => !progress.isCompleted && progress.userId === selectedUserData?._id
    ), 
    [chatProgress, selectedUserData?._id]
  );

  // Use useMemo for filtered progress items
  const activeProgress = useMemo(() => 
    chatProgress.filter(p => !p.isCompleted && p.userId === selectedUserData?._id),
    [chatProgress, selectedUserData?._id]
  );

  const handleNewMessage = useCallback(newMessage => {
    dispatch(addMessage(newMessage));
    dispatch(resetUnreadMessages(reelId));
  }, [dispatch, reelId]);

  useEffect(() => {
    if (reelId) {
      dispatch(resetUnreadMessages(reelId));
    }
    socketService.emit('new-reel', {
      loggedInUserId: loggedInUserData?._id,
      userId: selectedUserData?._id,
    });
    socketService.on(`new-reel/${reelId}`, handleNewMessage);
    return () => {
      socketService.removeListener(`new-reel/${reelId}`, handleNewMessage);
    };
  }, [reelId, dispatch, loggedInUserData?._id, selectedUserData?._id, handleNewMessage]);

  useEffect(() => {
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = useCallback(() => {
    socketService.emit(`new-reel`, {
      loggedInUserId: loggedInUserData?._id,
      userId: selectedUserData?._id,
    });
  }, [loggedInUserData?._id, selectedUserData?._id]);

  const renderMessageItem = useCallback(({ item }) => {
    const isReceiver = item?.sender?._id === selectedUserData?._id;
    const isVideo = item?.post?.media[0]?.mediaType?.startsWith('video');
    const formattedDate = item?.post?.updatedAt
      ? format(parseISO(item.post.updatedAt), 'HH:mm')
      : '00:00';
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('SlideVideoView', { videoDetails: item })}
        className={`p-2 h-full w-[49%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
        <View className="h-full w-full">
          {isVideo ? (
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
              source={{ uri: item?.post?.media[0]?.mediaId }}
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
  }, [navigation, selectedUserData?._id]);

  // Fixed progress indicator with proper dimensions and positioning
  const renderProgressIndicators = useMemo(() => {
    if (!isUploading) return null;
    
    return (
      <View style={styles.progressContainer}>
        {activeProgress.map((e: progressState) => (
          <View
            key={e.id}
            style={styles.progressItem}>
            <CircularProgress
              value={e.progress}
              inActiveStrokeColor={'#ffff'}
              inActiveStrokeOpacity={1}
              progressValueColor={'#fff'}
              valueSuffix={'%'}
              activeStrokeWidth={2}
              inActiveStrokeWidth={2}
              radius={20}
              progressValueFontSize={11}
              valueSuffixStyle={{ fontSize: 11 }}
              progressValueStyle={{ fontWeight: '500' }}
            />
          </View>
        ))}
      </View>
    );
  }, [isUploading, activeProgress]);

  return (
    <View style={styles.container}>
      <View style={styles.messagesContainer}>
        {isLoading ? (
          <ActivityIndicator size="large" color="black" style={{ marginTop: '30%' }} />
        ) : reversedMessages.length > 0 ? (
          reversedMessages.map((el: any, i: any) => (
            <View className="w-full h-48 my-8" key={i}>
              {renderMessageItem({ item: el, index: i })}
            </View>
          ))
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="mt-[40%] text-xs text-[#656464]">
              You and {userName ? userName : 'User2'} haven't shared anything yet.
            </Text>
          </View>
        )}
      </View>
      
      {/* Progress indicator section at bottom */}
      {isUploading && (
        <View style={styles.progressSection}>
          {activeProgress.map((e: progressState) => (
            <View key={e.id} style={styles.progressItem}>
              <CircularProgress
                value={e.progress}
                inActiveStrokeColor={'#ffff'}
                inActiveStrokeOpacity={1}
                progressValueColor={'#fff'}
                valueSuffix={'%'}
                activeStrokeWidth={2}
                inActiveStrokeWidth={2}
                radius={20}
                progressValueFontSize={11}
                valueSuffixStyle={{ fontSize: 11 }}
                progressValueStyle={{ fontWeight: '500' }}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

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
});

export default Chat;