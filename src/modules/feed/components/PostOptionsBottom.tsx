import React, { useCallback } from 'react';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { BackdropPressBehavior } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';
import { modalInitialState, showModal } from '../../../store/modal/modalSlice';
import { useNavigation, useRoute } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Entypo';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface Props {
  backdropDisappearsIndex?: number;
  backdropAppearsIndex?: number;
  backdropPressBehavior?: BackdropPressBehavior;
  renderBackdrop?: boolean;
  sheetRef: React.Ref<BottomSheetMethods>;
  snapPoints: (string | number)[];
  postId: string;
  metId?: string;
  callback?: () => void;
  showDelete: boolean;
  openShareModal?: () => void;
}

export default function PostOptionsBottom({
  backdropDisappearsIndex = -1,
  backdropAppearsIndex = 0,
  backdropPressBehavior = 'close',
  renderBackdrop = true,
  sheetRef,
  snapPoints,
  postId,
  metId,
  callback,
  showDelete,
  openShareModal,
}: Props) {
  const { mutate: deleteMet, isLoading } = useMutation(Api.deletePost);
  const { mutate: deletePost, isLoading: isPostDeleteLoading } = useMutation(Api.deleteUserPost);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { name: screen } = useRoute();

  const Backdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        pressBehavior={backdropPressBehavior}
        disappearsOnIndex={backdropDisappearsIndex}
        appearsOnIndex={backdropAppearsIndex}
      />
    ),
    []
  );

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
  };

  const handleDelete = () => {
    dispatch(
      showModal({
        visible: true,
        text1: 'Delete post',
        text2: 'Are you sure you want to delete this post?',
        buttonText: 'loading',
        buttonCallback: handleDelete,
        closeModal: closeModal,
      })
    );

    const mutate = metId ? deleteMet : deletePost;
    const id = metId ? metId : postId;
    console.log('🚀 ~ handleDelete ~ postId:', postId);
    console.log('🚀 ~ handleDelete ~ metId:', metId);

    mutate(id, {
      onSuccess: () => {
        closeModal();

        setTimeout(() => {
          if (screen !== 'Feed') navigation.goBack();

          dispatch(
            showModal({
              visible: true,
              text1: 'Post deleted',
              text2: '',
              buttonText: 'Close',
              buttonCallback: () => {
                closeModal();
                if (callback) callback();
              },
              closeModal: () => {
                closeModal();
                if (callback) callback();
              },
            })
          );
        }, 200);
      },
      onError: err => {
        console.log('🚀 ~ onPressDelete ~ err:', err);
        Toast.show({
          type: 'error',
          text1: 'Something went wrong',
        });
        closeModal();
      },
    });
  };

  const onPressDelete = () => {
    // @ts-ignore
    sheetRef?.current?.close();

    if (isLoading || isPostDeleteLoading) return;

    dispatch(
      showModal({
        visible: true,
        text1: 'Delete post',
        text2: 'Are you sure you want to delete this post?',
        buttonText: 'Delete',
        buttonCallback: handleDelete,
        closeModal: closeModal,
      })
    );
  };

  return (
    <BottomSheet
      backdropComponent={renderBackdrop ? Backdrop : undefined}
      enableContentPanningGesture={true}
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      // onChange={handleSheetChanges}
      handleIndicatorStyle={{ backgroundColor: 'black', height: 1.5, width: 80 }}
      style={{
        borderRadius: 25,
        overflow: 'hidden',
        zIndex: 9999999999,
      }}
      enablePanDownToClose
      // index={0}
      // snapPoints={snapPoints}
    >
      <View style={styles.contentContainer}>
        <View className="items-center">
          <TouchableOpacity
            onPress={() => {}}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <Feather name="edit" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Edit</Text>
        </View>
        <View className="items-center">
          <TouchableOpacity
            onPress={() => {}}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <FontAwesome name="bookmark" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Save</Text>
        </View>
        <View className="items-center">
          <TouchableOpacity
            onPress={() => {}}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <Feather name="download" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Save video</Text>
        </View>
        <View className="items-center">
          <TouchableOpacity
            onPress={openShareModal}
            className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
            <Feather name="share" color={'white'} size={20} />
          </TouchableOpacity>
          <Text className="text-black text-[14px] mt-2">Share to</Text>
        </View>
        {showDelete ? (
          <View className="items-center">
            <TouchableOpacity
              onPress={onPressDelete}
              className="bg-[#7F7F7F] rounded-full flex-row items-center justify-center h-12 w-12">
              <MaterialCommunityIcons name="delete-outline" color={'white'} size={20} />
            </TouchableOpacity>
            <Text className="text-black text-[14px] mt-2">Delete</Text>
          </View>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    //     alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginTop: 25,
  },
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
  },
});
