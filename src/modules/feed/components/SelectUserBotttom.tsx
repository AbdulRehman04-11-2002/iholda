import React, { useCallback, useEffect, useMemo, useState } from 'react';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Text, TouchableOpacity, View, StyleSheet, Image } from 'react-native';
import { BackdropPressBehavior } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Icons from '../../../components/Icons';
import Api from '../../../services/Api';
import { useQuery } from 'react-query';
import { getImageLink } from '../../moments/helpers/imageHelpers';

interface Props {
  backdropDisappearsIndex?: number;
  backdropAppearsIndex?: number;
  backdropPressBehavior?: BackdropPressBehavior;
  renderBackdrop?: boolean;
  sheetRef: React.Ref<BottomSheetMethods>;
  selectedUsers: string[];
  setSelectedUsers: any;
}

export default function SelectUserBotttom({
  backdropDisappearsIndex = -1,
  backdropAppearsIndex = 0,
  backdropPressBehavior = 'close',
  renderBackdrop = true,
  sheetRef,
  selectedUsers,
  setSelectedUsers,
}: Props) {
  const { data } = useQuery('userFollowing', Api.getUserFollowing);
  const [users, setUsers] = useState<any>();
  const [selectedIndex, setSelectedIndex] = useState<number>();
  console.log("🚀 ~ selectedIndex:", selectedIndex)

  useEffect(() => {
    if (data) setUsers(data);
  }, [data]);

  const snapPoints = useMemo(() => ['100%'], []);

  const closeSheet = () => {
    // @ts-ignore
    sheetRef?.current?.close();
  };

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

  const onPressItem = (e: any, i: number) => {
    const itemId = e?._id;
    const userName = e.userName;
    if (!itemId) return;
    setSelectedIndex(i);
    setSelectedUsers([{ _id: itemId, userName }]);
    return;
    const isUserAlreadySelected = selectedUsers.some((user: any) => user._id === itemId);

    if (isUserAlreadySelected) {
      console.log('user exists');
      setSelectedUsers([]);
    } else {
      console.log('user does not exists');
      setSelectedUsers([{ _id: itemId, userName }]);
    }
  };

  const renderItem = useCallback(
    ({ item: e, index }: any) => !e?.userName?null:(
      <TouchableOpacity
        onPress={() => onPressItem(e, index)}
        className="bg-[#F9F9F9] flex-row py-5 rounded-lg px-4 mt-4 items-center">
        <View
          //           onPress={() => onPressItem(e)}
          style={{
            borderColor: '#000000',
            width: 24,
            height: 24,
            borderRadius: 15,
            borderWidth: 2,
            padding: 3,
          }}>
          <View
            style={{
              height: '100%',
              width: '100%',
              backgroundColor: selectedIndex === index
                ? '#000000'
                : 'transparent',
              borderRadius: 100,
            }}
          />
        </View>
        <Image
          source={{ uri: getImageLink(e?.photo?.mediaId) }}
          className="h-10 w-10 rounded-full ml-2"
          resizeMode="cover"
        />
        <Text className="text-[#494949] font-medium ml-4">{e?.userName}</Text>
      </TouchableOpacity>
    ),
    [selectedUsers]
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
        borderRadius: 0,
        overflow: 'hidden',
        zIndex: 99999999999999,
      }}
      enablePanDownToClose
      // index={0}
      // snapPoints={snapPoints}
    >
      <View style={styles.contentContainer}>
        <View className="flex-row justify-between">
          <TouchableOpacity onPress={closeSheet}>
            <AntDesign name="close" size={20} color="black" />
          </TouchableOpacity>
          <Text className="text-black text-[14px] font-medium self-center">Select user</Text>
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
            // value={searchTxt}
            onChangeText={e => {
              if (!e) return setUsers(data);
              const filteredList = data?.data?.data.filter(({ userName }: any) =>
                userName?.toLowerCase()?.includes(e?.toLowerCase())
              );

              setUsers({ data: { data: filteredList } });
            }}
            placeholderTextColor={colors['black-o-30']}
            placeholder="Search"
            customInputClass="text-black py-2"
          />
        </View>

        <BottomSheetFlatList
          data={users?.data?.data}
          keyExtractor={(i: any) => i?._id}
          renderItem={renderItem}
        />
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
