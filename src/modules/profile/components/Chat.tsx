import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import Api from '../../../services/Api';
import Video from 'react-native-video';
import { useDispatch, useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import socketService from '../../../services/Socket';
import { addMessage } from '../../../store/chat/chatSlice';

const Chat = React.memo(({ reelId }: any) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { messages, isLoading } = useSelector(state => state.chat);
  const selectedUserData = useSelector(state => state.ui.selectedUserData);
  const loggedInUserData = useSelector(selectUser);
  console.log(messages, 'messages');
  const handleNewMessage = newMessage => {
    dispatch(addMessage(newMessage));
  };

  useEffect(() => {
    socketService.emit('new-reel', {
      loggedInUserId: loggedInUserData._id,
      userId: selectedUserData._id,
    });

    socketService.on(`new-reel/${reelId}`, handleNewMessage);

    return () => {
      // Correctly remove the listener by specifying both the event name and the function
      socketService.removeListener(`new-reel/${reelId}`, handleNewMessage);
    };
  }, [reelId, dispatch, loggedInUserData._id, selectedUserData._id]);

  useEffect(() => {
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = () => {
    socketService.emit(`new-reel`, {
      loggedInUserId: loggedInUserData._id,
      userId: selectedUserData._id,
    });
  };

  const renderMessageItem = useCallback(({ item }) => {
    console.log(item?._id, 'item');
    const isReceiver = item.sender._id === selectedUserData._id;
    const isVideo = item.post.media[0].mediaType === 'video/quicktime';
    const videoThumbnailUrl: any = isVideo ? getImageLink(item?.post?.thumbnail?.mediaId) : null;
    return (
      <TouchableOpacity
        onPress={() =>
          item.post.media[0].mediaType === 'video/quicktime' &&
          navigation.navigate('SlideVideoView', { videoDetails: item })
        }
        className={`p-2 ${isReceiver ? 'items-start' : 'items-end'}`}>
        {isVideo ? (
          <>
            <View className="relative rounded-t-md w-[49%] h-48 ">
              <Image
                source={{ uri: getImageLink(videoThumbnailUrl) }}
                className="w-full h-full rounded-t-md"
              />
              <AntDesign name="play" size={24} color="#FFF" className="absolute inset-0 m-auto" />
            </View>
          </>
        ) : (
          <Image
            source={{ uri: getImageLink(item.post.media[0].mediaId) }}
            className="w-[49%] h-48 rounded-t-md"
          />
        )}
        <View className="bg-[#e2e3e2] w-[49%] rounded-b-md">
          <Text className=" text-black p-2 rounded-md">{item.post.subText}</Text>
        </View>
      </TouchableOpacity>
    );
  }, []);

  return (
    <View className="flex-1">
      <FlatList
        scrollEnabled={false}
        data={messages.data}
        renderItem={renderMessageItem}
        keyExtractor={item => item._id}
        ListFooterComponent={() => (isLoading ? <ActivityIndicator /> : null)}
      />
    </View>
  );
});

export default Chat;
