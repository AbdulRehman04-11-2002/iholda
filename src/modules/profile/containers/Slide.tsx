import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Chat from '../components/Chat';
import { ChatContact } from '../components/ChatContact';
import { setReelSelectedUserId, toggleRecordButtonVisibility } from '../../../store/uiSlice';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

export const Slide = ({ otherProfile, username }: any) => {
  const dispatch = useDispatch();
  const [showChat, setShowChat] = useState(false);
  const [reelsId, setReelsId] = useState<string | undefined>();
  const { chats } = useSelector((state: any) => state.chat);
  const { user } = useSelector(userSelector);
  console.log(chats, 'userChats');
  const handlePress = (itemId: string, selectedUserData: any) => {
    console.log(itemId, 'itemId')
    dispatch(setReelSelectedUserId(selectedUserData));
    setReelsId(itemId);
    setShowChat(true);
    dispatch(toggleRecordButtonVisibility());
  };

  const getContact = (chat: any) => {
    console.log(chat, 'chatMessages');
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
      ) : chats?.data?.length > 0 ? (
        chats.data.map((chat, index) => {
          console.log(chat, 'userChats')
          const contact = getContact(chat);
          return (
            <ChatContact
              key={index}
              unreadMessages={chat?.unreadMessages}
              time={chat?.chat?.createdAt}
              receiver={contact}
              itemId={chat?._id}
              onPress={() => handlePress(chat?.chat?._id, contact)}
            />
          );
        })
      ) : (
        <Text
          style={{ textAlign: 'center', marginTop: '30%', color: 'gray', marginHorizontal: '10%' }}>
          Your contact list and chats will appear here once you start interacting with others.
        </Text>
      )}
    </View>
  );
};
