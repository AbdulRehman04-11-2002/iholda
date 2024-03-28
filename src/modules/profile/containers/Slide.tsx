import React, { useEffect, useState } from 'react';
import { View, FlatList, Text } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import Chat from '../components/Chat';
import Api from '../../../services/Api'; // Make sure to import your API service correctly
import { ChatContact } from '../components/ChatContact';
import { setReelSelectedUserId } from '../../../store/uiSlice';
import { useDispatch, useSelector } from 'react-redux';

export const Slide = ({ handleRecordButtonShow, otherProfile }: any) => {
  const dispatch = useDispatch();
  const [showChat, setShowChat] = useState(false);
  const [reelsId, setReelsId] = useState();
  const { chats } = useSelector((state: any) => state.chat);

  const handlePress = (itemId, selectedUserData) => {
    dispatch(setReelSelectedUserId(selectedUserData));
    setReelsId(itemId);
    setShowChat(true);
    handleRecordButtonShow();
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white', padding: 8 }}>
      {showChat || otherProfile ? (
        <Chat reelId={reelsId} />
      ) : (
        chats?.data?.map((chat, index) => (
          <ChatContact
            key={index}
            receiver={chat.receiver}
            itemId={chat._id}
            onPress={() => handlePress(chat._id, chat.receiver)}
          />
        ))
      )}
    </View>
  );
};
