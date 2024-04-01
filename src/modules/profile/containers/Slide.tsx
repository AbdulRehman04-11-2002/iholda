import React, { useEffect, useState } from 'react';
import { View, FlatList, Text } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import Chat from '../components/Chat';
import Api from '../../../services/Api'; // Make sure to import your API service correctly
import { ChatContact } from '../components/ChatContact';
import { setReelSelectedUserId, toggleRecordButtonVisibility } from '../../../store/uiSlice';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import socketService from '../../../services/Socket';
import { updateChatAndMoveToTop } from '../../../store/chat/chatSlice';

export const Slide = ({ otherProfile, username }: any) => {
  const dispatch = useDispatch();
  const [showChat, setShowChat] = useState(false);
  const [reelsId, setReelsId] = useState();
  const { chats } = useSelector((state: any) => state.chat);
  console.log(chats, 'chats');
  const { user } = useSelector(userSelector);

  const handleNewMessage = newMessage => {
    console.log(newMessage, 'newMessage');
    dispatch(updateChatAndMoveToTop(newMessage.data));
  };

  useEffect(() => {
    socketService.emit('reel-chats');
    socketService.on(`reel-chats/${user._id}`, handleNewMessage);
    return () => {
      socketService.removeListener(`reel-chats/${user._id}`, handleNewMessage);
    };
  }, [user._id, dispatch]);

  useEffect(() => {
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = () => {
    socketService.emit(`reel-chats`);
  };

  const handlePress = (itemId, selectedUserData) => {
    dispatch(setReelSelectedUserId(selectedUserData));
    setReelsId(itemId);
    setShowChat(true);
    dispatch(toggleRecordButtonVisibility());
  };

  const getContact = (chat: any) => {
    if (chat.sender._id === user._id) {
      return chat.receiver;
    } else {
      return chat.sender;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white', padding: 8 }}>
      {showChat || otherProfile ? (
        <Chat reelId={reelsId} userName={otherProfile && username} />
      ) : (
        chats?.data?.map((chat, index) => {
          const contact = getContact(chat);
          return (
            <ChatContact
              key={index}
              unreadMessages={chat.unreadMessages}
              time={chat?.chat?.updatedAt}
              receiver={contact}
              itemId={chat._id}
              onPress={() => handlePress(chat._id, contact)}
            />
          );
        })
      )}
    </View>
  );
};
