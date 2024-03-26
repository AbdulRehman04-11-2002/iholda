import React, { useEffect, useState } from 'react';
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
import Video, { ResizeMode } from 'react-native-video';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/userDataSlice';
import io from 'socket.io-client';
import socketService from '../../../services/Socket';

const Chat = React.memo(({ reelId }: any) => {
  const selectedUserData = useSelector((state: any) => state.ui.selectedUserData);
  console.log(selectedUserData, 'selected user data');
  const loggedInUserData = useSelector(selectUser);
  const navigation = useNavigation();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  useEffect(() => {
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = () => {
    socketService.emit(`new-reel`, {
      loggedInUserId: loggedInUserData._id,
      userId: selectedUserData._id,
    });
  };
  useEffect(() => {
    socketService.initializeSocket();
    const handleNewMessage = newMessage => {
      console.log(newMessage, 'handleNewMessage');
      setMessages(prevMessages => [...prevMessages, newMessage]);
    };
    socketService.on(`new-reel/${reelId}`, handleNewMessage);
    fetchMessages();

    return () => {
      socketService.removeListener(`new-reel/${reelId}`, handleNewMessage);
      socketService.disconnect();
    };
  }, [reelId, currentPage]);

  const fetchMessages = async () => {
    if (isLoading || currentPage > totalPages) return;
    setIsLoading(true);
    try {
      const response = await Api.getReelMessages({
        userId: selectedUserData._id,
        page: currentPage,
      });
      console.log(response.data.data, 'fetch messages');
      setMessages(prev => [...prev, ...response.data.data]);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndReached = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prevPage => prevPage + 1);
    }
  };

  const renderMessageItem = ({ item }) => {
    const isReceiver = item.sender._id === selectedUserData._id;
    return (
      <TouchableOpacity
        onPress={() =>
          item.post.media[0].mediaType === 'video/quicktime' &&
          navigation.navigate('SlideVideoView', { videoDetails: item })
        }
        className={`p-2 ${isReceiver ? 'items-start' : 'items-end'}`}>
        {item.post.media[0].mediaType === 'video/quicktime' ? (
          <>
            <View className="relative rounded-t-md w-[49%] h-48">
              <Video
                source={{ uri: getVideoLink(item.post.media[0].mediaId) }}
                resizeMode={ResizeMode.COVER}
                paused={true}
                style={{
                  width: '100%',
                  height: '100%',
                  borderTopRightRadius: 8,
                  borderTopLeftRadius: 8,
                }}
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
  };

  return (
    <View className="flex-1">
      <FlatList
        data={messages}
        renderItem={renderMessageItem}
        keyExtractor={item => item.post._id + Math.random()}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.8}
        inverted
        ListFooterComponent={() => isLoading && <ActivityIndicator />}
      />
    </View>
  );
});

export default Chat;
