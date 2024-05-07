import { memo, useMemo, useState } from 'react';
import { FlatList, ListRenderItem, Modal, Pressable, Text, TextInput, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';
import { CountryCodeType } from '../../../types/AuthTypes';

type Props = {
  visible: boolean;
  onCloseModal: () => void;
  countries: CountryCodeType[];
  onPressCountry: (value: CountryCodeType) => void;
};

const CountriesModal = ({ visible, onCloseModal, countries, onPressCountry }: Props) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCountries = useMemo(() => {
    return countries?.filter((country: CountryCodeType) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [countries, searchQuery]);

  const renderItem: ListRenderItem<CountryCodeType> = ({ item }) => (
    <Pressable
      className="flex-row items-center mb-5"
      onPress={() => {
        onPressCountry(item);
        onCloseModal();
      }}>
      <Text className="mr-2 text-36">{item.emoji}</Text>
      <Text className={text({ type: 'r16', class: 'flex-shrink' })}>
        {item.name} ({item.phone})
      </Text>
    </Pressable>
  );
  const keyExtractor = (item: CountryCodeType) => item.phone + item.name;

  return (
    <Modal statusBarTranslucent visible={visible} onRequestClose={onCloseModal} transparent>
      <View className="flex-1 justify-center items-center px-4 overflow-hidden">
        <Animated.View
          entering={SlideInDown}
          className="bg-white my-20 w-full rounded-2xl px-4 overflow-hidden">
          <TextInput
            placeholder="Search countries"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 8,
              padding: 10,
              marginVertical: 10,
              color: 'black',
              // backgroundColor:'red'
            }}
          />
          <FlatList
            windowSize={10}
            removeClippedSubviews
            className="pb-4 pt-5"
            data={filteredCountries || []}
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View
                style={{ alignItems: 'center', justifyContent: 'center', marginVertical: '10%' }}>
                <Text style={{ fontSize: 16, color: 'black', flex: 1 }}>No countries found</Text>
              </View>
            )}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default memo(CountriesModal);
