import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
} from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { getImageLink } from '../helpers/imageHelpers';

const LinkStore = ({ navigation, route }: any) => {
  const { linkedStore } = route?.params ?? [];

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrap}>
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text className="font-Regular text-[14.15px] tracking-[0.54px] text-black">
              Linked stores
            </Text>
          }
        />
      </View>
      <View style={styles.listWrap}>
        <FlatList
          data={linkedStore}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardLeft}>
                <Image
                  style={styles.storeImage}
                  source={
                    item?.photo?.mediaId
                      ? { uri: getImageLink(item.photo.mediaId) }
                      : require('../../../../assets/images/business-avatar.png')
                  }
                />
                <View style={styles.cardTextWrap}>
                  <Text
                    className="font-semibold text-[16.33px] text-black"
                    numberOfLines={1}>
                    {item?.name}
                  </Text>
                  <Text
                    style={styles.subtitle}
                    className="font-Regular text-[13.27px] text-black opacity-70"
                    numberOfLines={1}>
                    {item?.address?.slice(0, 10)}
                    {item?.address && item?.businessType ? ' | ' : ''}
                    {item?.businessType}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.selectBtn}
                onPress={() =>
                  navigation.navigate('SelectItems', { menuID: item?._id })
                }>
                <Text className="font-Regular text-[13.27px] text-black">
                  Select
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerWrap: {
    paddingHorizontal: 26,
    paddingVertical: 15.5,
  },
  listWrap: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  storeImage: {
    width: 56,
    height: 56,
    borderRadius: 10,
    marginRight: 12,
  },
  cardTextWrap: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  subtitle: {
    marginTop: 2,
  },
  selectBtn: {
    paddingLeft: 12,
  },
});

export default LinkStore;
