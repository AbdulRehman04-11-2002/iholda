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
import { format, parseISO } from 'date-fns';
import VideoWithLoader from '../../../components/VideoWithLoader';

const Chat = React.memo(({ reelId, userName }: any) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { messages, isLoading } = useSelector(state => state.chat);
  const selectedUserData = useSelector(state => state.ui.selectedUserData);
  const loggedInUserData = useSelector(selectUser);
  const reversedMessages = messages.data.slice().reverse();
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
    const isReceiver = item?.sender?._id === selectedUserData?._id;
    const isVideo = item?.post?.media[0]?.mediaType?.startsWith('video');
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('SlideVideoView', { videoDetails: item })}
        className={`p-2 h-full w-[49%] flex-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
        <View className="h-full w-full">
          {isVideo ? (
            <View className="h-full w-full">
              <VideoWithLoader
                style={{ borderRadius: 6 }}
                mediaId={item.post?.media[0]?.mediaId}
                thumbnail
                paused={true}
                muted
                repeat={false}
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
              source={{ uri: getImageLink(item?.post?.media[0]?.mediaId) }}
              className="w-full rounded-t-md h-full"
            />
          )}
        </View>
        {item?.post?.subText && (
          <View className="bg-[#e2e3e2] rounded-b-md">
            <Text className="text-black p-2">{item?.post?.subText}</Text>
          </View>
        )}
        <Text className={`text-[#858585] mt-1 ${isReceiver ? 'self-start' : 'self-end'}`}>
          {format(parseISO(item?.post?.updatedAt), 'HH:mm')}
        </Text>
      </TouchableOpacity>
    );
  }, []);

  return (
    <View className="flex-1">
      {isLoading ? (
        <ActivityIndicator size="large" color="black" style={{ marginTop: '30%' }} />
      ) : reversedMessages.length > 0 ? (
        reversedMessages.map((el: any, i: any) => (
          <View className="w-full h-48 my-8">{renderMessageItem({ item: el, index: i })}</View>
        ))
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="mt-[40%] text-xs text-[#656464]">
            You and {userName ? userName : 'User2'} haven't shared anything yet.
          </Text>
        </View>
      )}

      {/* <FlatList
        scrollEnabled={false}
        data={messages.data}
        renderItem={renderMessageItem}
        keyExtractor={item => item._id}
        ListFooterComponent={() => (isLoading ? <ActivityIndicator /> : null)}
      /> */}
    </View>
  );
});

export default Chat;
