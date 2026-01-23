import React, { useCallback } from 'react';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { BackdropPressBehavior } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import { useMutation } from '@tanstack/react-query';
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
  visibility: string;
  setVisiblity: (v: string) => void;
  onPressTo: () => void;
}

export default function PostVisiblityBottom({
  backdropDisappearsIndex = -1,
  backdropAppearsIndex = 0,
  backdropPressBehavior = 'close',
  renderBackdrop = true,
  sheetRef,
  snapPoints,
  visibility,
  setVisiblity,
  onPressTo,
}: Props) {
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

  return (
    <BottomSheet
      backdropComponent={renderBackdrop ? Backdrop : undefined}
      enableContentPanningGesture={true}
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      // onChange={handleSheetChanges}
      handleIndicatorStyle={{ display: 'none' }}
      style={{
        borderRadius: 25,
        overflow: 'hidden',
        zIndex: 99999999999999,
      }}
      enablePanDownToClose
      // index={0}
      // snapPoints={snapPoints}
    >
      <View style={styles.contentContainer}>
        <Text className="text-black text-center w-full text-[12px] font-medium">
          Choose who will see this post
        </Text>

        {['Everyone', '/To'].map(e => (
          <TouchableOpacity
            className="bg-[#F1F1F1] flex-row py-3 rounded-full px-4 justify-between mt-4"
            onPress={() => (e === '/To' ? onPressTo() : setVisiblity(e))}>
            <Text className="text-[#494949] font-medium">{e}</Text>
            <TouchableOpacity
              onPress={() => (e === '/To' ? onPressTo() : setVisiblity(e))}
              style={{
                borderColor: '#000000',
                width: 20,
                height: 20,
                borderRadius: 15,
                borderWidth: 2,
                padding: 3,
              }}>
              <View
                style={{
                  height: '100%',
                  width: '100%',
                  backgroundColor: visibility !== e ? 'transparent' : '#000000',
                  borderRadius: 100,
                }}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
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
    paddingHorizontal: 20,
  },
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
  },
});
