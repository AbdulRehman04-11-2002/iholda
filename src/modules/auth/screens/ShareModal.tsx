import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';

const ShareModal = ({ visible, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const dummyUsers = [
    { id: 1, username: 'username', avatar: 'https://picsum.photos/200'},
    { id: 2, username: 'username', avatar: 'https://picsum.photos/200'},
    { id: 3, username: 'username', avatar: 'https://picsum.photos/200'},
    { id: 4, username: 'username', avatar: 'https://picsum.photos/200'},
    { id: 5, username: 'username', avatar: 'https://picsum.photos/200'},
  ];

  const socialIcons = [
    { id: 'refresh', icon: 'https://picsum.photos/200' },
    { id: 'link', icon: 'https://picsum.photos/200' },
    { id: 'whatsapp', icon: 'https://picsum.photos/200' },
    { id: 'tiktok', icon: 'https://picsum.photos/200' },
    { id: 'instagram', icon: 'https://picsum.photos/200' },
    { id: 'facebook', icon: 'https://picsum.photos/200' },
    { id: 'twitter', icon: 'https://picsum.photos/200' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        activeOpacity={1} 
        onPress={onClose} 
        className="flex-1 bg-black/50"
      >
        <TouchableOpacity 
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()} 
          className="flex-1 mt-56 bg-white rounded-t-3xl"
        >
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <TouchableOpacity onPress={onClose}>
             <Icon name='cross' size={40}/>
            </TouchableOpacity>
            <Text className="text-lg font-semibold">Share Live</Text>
            <View className="w-6" />
          </View>

          {/* Search Input */}
          <View className="p-4">
            <TextInput
              className="bg-gray-100 px-4 py-2 rounded-full"
              placeholder="Search user"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* User List */}
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {dummyUsers.map((user) => (
              <View
                key={user.id}
                className="flex-row items-center justify-between px-4 py-2"
              >
                <View className="flex-row items-center">
                  <Image
                    source={{ uri: user.avatar }}
                    className="w-10 h-10 rounded-full"
                  />
                  <Text className="ml-3 text-base">{user.username}</Text>
                </View>
                <TouchableOpacity 
                  className="bg-green-500 px-6 py-1.5 rounded-full"
                  activeOpacity={0.7}
                >
                  <Text className="text-white text-base">Share</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {/* Share to Section */}
          <View className="p-4 border-t border-gray-200">
            <Text className="text-center mb-4 text-base">Share to</Text>
            <View className="flex-row justify-around">
              {socialIcons.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  className="items-center"
                  activeOpacity={0.7}
                >
                  <View className="w-12 h-12 bg-gray-100 rounded-full items-center justify-center">
                    <Image 
                      source={{uri:item.icon}}
                      className="w-6 h-6"
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export default ShareModal;