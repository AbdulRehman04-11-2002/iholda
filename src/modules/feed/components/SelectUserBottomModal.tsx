import React, { useCallback, useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { useUserFollowingQuery } from '../../../services/social/social.query';
import { useSearchUsersInfiniteQuery } from '../../../services/users/users.query';
import type { SocialUserSummary } from '../../../types/SocialTypes';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUsers: Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>;
  setSelectedUsers: React.Dispatch<
    React.SetStateAction<Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>>
  >;
  setSharePostModal: React.Dispatch<React.SetStateAction<boolean>>;
  SharePostModal: React.ComponentType;
  modalOpen?: boolean;
}

export const SelectUserBottomModal = ({
  selectedUsers,
  setSelectedUsers,
  isVisible,
  setSharePostModal,
  setIsVisible,
  SharePostModal,
  modalOpen = true,
}: Props) => {
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState(searchText);
  const { data: followingData, refetch: refetchFollowing } = useUserFollowingQuery({
    enabled: false,
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch } =
    useSearchUsersInfiniteQuery({ searchText: debouncedSearchText, enabled: isVisible });
  const userData: Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>> =
    debouncedSearchText === ''
      ? (followingData?.data?.users ?? [])
      : (data?.pages.flatMap(page => page.data) ?? []);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 215);

    return () => {
      clearTimeout(handler);
    };
  }, [searchText]);

  useEffect(() => {
    if (searchText.trim() === '') {
      refetchFollowing();
    } else {
      setDebouncedSearchText(searchText);
    }
  }, [searchText, refetchFollowing]);

  useEffect(() => {
    if (isVisible) {
      refetch();
    }
  }, [isVisible, refetch, debouncedSearchText]);

  const onPressItem = (e: Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>) => {
    const itemId = e._id;
    const userName = e.userName;
    if (!itemId) return;
    const isUserAlreadySelected = selectedUsers.some(user => user._id === itemId);

    if (isUserAlreadySelected) {
      setSelectedUsers(selectedUsers.filter(user => user._id !== itemId));
    } else {
      setSelectedUsers([{ _id: itemId, userName, photo: e.photo }]);
      if (modalOpen) {
        setSharePostModal(true);
      } else {
        setIsVisible(false);
      }
    }
  };

  const renderItem = useCallback(
    ({ item: e }: { item: Pick<SocialUserSummary, '_id' | 'userName' | 'photo'> }) => (
      <TouchableOpacity
        onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-5 rounded-lg px-4 mt-4 items-center justify-between pr-4"
      >
        <View className="flex-row items-center">
          <View
            style={{
              borderColor: '#000000',
              width: 24,
              height: 24,
              borderRadius: 12,
              borderWidth: 2,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {selectedUsers.some(user => user._id === e._id) && (
              <View
                style={{
                  height: 12,
                  width: 12,
                  backgroundColor: '#000000',
                  borderRadius: 6,
                }}
              />
            )}
          </View>
          <Image
            source={{ uri: typeof e?.photo === 'string' ? e.photo : undefined }}
            className="h-10 w-10 rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#494949] font-medium ml-4">{e?.userName}</Text>
        </View>
        {/* {user?.following.includes(e?._id) && (
          <Text className="bg-[#e8e9e8] py-1 px-2 text-[11px] rounded text-black">Following</Text>
        )} */}
      </TouchableOpacity>
    ),
    [selectedUsers]
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={styles.modal}
    >
      {SharePostModal ? <SharePostModal /> : null}
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                setIsVisible(false);
                setSelectedUsers([]);
              }}
            >
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text style={styles.title}>Select user</Text>
            <View />
          </View>

          <View className="my-4 mx-3">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search"
              customInputClass="text-black py-2"
            />
          </View>
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color={'black'} />
            </View>
          ) : userData?.length > 0 ? (
            <FlatList
              data={userData?.filter(user => user.userName)}
              keyExtractor={item => item._id}
              renderItem={renderItem}
              onEndReached={() => hasNextPage && fetchNextPage()}
              onEndReachedThreshold={0.7}
              ListFooterComponent={() =>
                isFetchingNextPage ? (
                  <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
                ) : null
              }
            />
          ) : (
            <View style={styles.centeredTextContainer}>
              <Text style={styles.noUsersText}>No Users Found</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    margin: 0,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  contentContainer: {
    backgroundColor: 'white',
    padding: 20,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
  centeredTextContainer: {
    flex: 1, // Take up all available space
    justifyContent: 'center', // Center vertically in the container
    alignItems: 'center', // Center horizontally in the container
  },
  noUsersText: {
    fontSize: 16, // Adjust size as needed
    color: '#494949', // Adjust color as needed
    textAlign: 'center', // Ensure text is centered if it wraps to a new line
  },
});
