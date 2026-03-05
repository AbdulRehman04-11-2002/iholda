import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Image, ActivityIndicator } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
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
  setSharePostModal?: React.Dispatch<React.SetStateAction<boolean>>;
  SharePostModal?: React.ComponentType;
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
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['60%', '90%'], []);
  const { data: followingData, refetch: refetchFollowing } = useUserFollowingQuery({
    enabled: false,
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch } =
    useSearchUsersInfiniteQuery({ searchText: debouncedSearchText, enabled: isVisible });

  const userData: Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>> =
    debouncedSearchText === ''
      ? followingData?.data?.users ?? []
      : data?.pages.flatMap(page => page.data) ?? [];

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

  useEffect(() => {
    if (isVisible) {
      bottomSheetModalRef.current?.present();
      const frame = requestAnimationFrame(() => {
        bottomSheetModalRef.current?.snapToIndex(0);
      });
      return () => cancelAnimationFrame(frame);
    }

    bottomSheetModalRef.current?.dismiss();
  }, [isVisible]);

  const closeSheet = useCallback(() => {
    bottomSheetModalRef.current?.dismiss();
    setIsVisible(false);
  }, [setIsVisible]);

  const closeSheetAndResetSelection = useCallback(() => {
    setSelectedUsers([]);
    closeSheet();
  }, [closeSheet, setSelectedUsers]);

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) {
        setIsVisible(false);
      }
    },
    [setIsVisible]
  );

  const expandSheet = useCallback(() => {
    bottomSheetModalRef.current?.snapToIndex(1);
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
    ),
    []
  );

  const onPressItem = (e: Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>) => {
    const itemId = e._id;
    const userName = e.userName;
    if (!itemId) return;

    const isUserAlreadySelected = selectedUsers.some(user => user._id === itemId);

    if (isUserAlreadySelected) {
      setSelectedUsers(selectedUsers.filter(user => user._id !== itemId));
      return;
    }

    setSelectedUsers([{ _id: itemId, userName, photo: e.photo }]);

    if (modalOpen) {
      setSharePostModal?.(true);
      return;
    }

    closeSheet();
  };

  const renderItem = useCallback(
    ({ item: e }: { item: Pick<SocialUserSummary, '_id' | 'userName' | 'photo'> }) => (
      <TouchableOpacity
        onPress={() => onPressItem(e)}
        className="bg-[#F9F9F9] flex-row py-5 rounded-lg px-4 mt-1 items-center justify-between"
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
            source={{ uri: typeof e.photo === 'string' ? e.photo : undefined }}
            className="h-10 w-10 rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#494949] font-medium ml-4">{e.userName}</Text>
        </View>
      </TouchableOpacity>
    ),
    [selectedUsers]
  );

  return (
    <>
      {SharePostModal ? <SharePostModal /> : null}
      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose
        onChange={handleSheetChange}
        onDismiss={() => setIsVisible(false)}
        backdropComponent={renderBackdrop}
        keyboardBehavior="interactive"
        android_keyboardInputMode="adjustResize"
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handle}
      >
        <BottomSheetView style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={closeSheetAndResetSelection}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text style={styles.title}>Select user</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View className="my-4 mx-3">
            <Input
              style={styles.input}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              onFocus={expandSheet}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search"
              customInputClass="text-black py-2"
            />
          </View>

          {isLoading ? (
            <View style={styles.centeredTextContainer}>
              <ActivityIndicator size="large" color="black" />
            </View>
          ) : userData.length > 0 ? (
            <BottomSheetFlatList
              data={userData.filter(user => user.userName)}
              keyExtractor={item => item._id}
              renderItem={renderItem}
              onEndReached={() => hasNextPage && fetchNextPage()}
              onEndReachedThreshold={0.7}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.listContent}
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
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
};

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  handle: {
    backgroundColor: '#D1D1D1',
    width: 46,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerSpacer: {
    width: 20,
    height: 20,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
  input: {
    backgroundColor: '#f4f4f4',
    paddingRight: 50,
    color: 'black',
  },
  listContent: {
    paddingBottom: 24,
  },
  centeredTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUsersText: {
    fontSize: 16,
    color: '#494949',
    textAlign: 'center',
  },
});
