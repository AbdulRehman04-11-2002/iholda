import React, { useEffect, useState } from 'react';
import { View, FlatList, Text } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import Chat from '../components/Chat';
import Api from '../../../services/Api'; // Make sure to import your API service correctly
import { ChatContact } from '../components/ChatContact';
import { setReelSelectedUserId } from '../../../store/uiSlice';
import { useDispatch } from 'react-redux';

export const Slide = React.memo(({ handleRecordButtonShow, otherProfile }: any) => {
  const dispatch = useDispatch();
  const [showChat, setShowChat] = useState(false);
  const [chats, setChats] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [reelsId, setReelsId] = useState();

  useEffect(() => {
    const fetchChats = async () => {
      if (isLoading || currentPage > totalPages) return;
      setIsLoading(true);
      try {
        const response = await Api.getReelChats(currentPage);
        console.log(response);
        setChats(prevChats => [...prevChats, ...response.data.data]);
        setTotalPages(response.data.pagination.totalPages);
      } catch (error) {
        console.error('Failed to fetch chats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChats();
  }, [currentPage]);

  const handlePress = (itemId, selectedUserData) => {
    dispatch(setReelSelectedUserId(selectedUserData));
    setReelsId(itemId);
    setShowChat(true);
    handleRecordButtonShow();
  };

  const renderChatContact = ({ item }) => (
    <ChatContact key={item._id} receiver={item.receiver} itemId={item._id} onPress={handlePress} />
  );

  const handleEndReached = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <View className="flex-1 bg-white px-2">
      {showChat || otherProfile ? (
        <Chat reelId={reelsId} />
      ) : (
        <FlatList
          data={chats}
          renderItem={renderChatContact}
          keyExtractor={item => item._id}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5} // You can adjust this threshold
          ListFooterComponent={() =>
            isLoading && (
              <View style={{ padding: 20 }}>
                <Text>Loading...</Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
});
