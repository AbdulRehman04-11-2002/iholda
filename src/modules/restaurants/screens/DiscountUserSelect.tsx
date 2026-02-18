import { Image, ScrollView, TouchableOpacity, View } from 'react-native';

import { Text } from 'react-native';
import { text } from '../../../theme/text';
import Header from '../../../components/Header/Header';
import { useRecentMetsQuery } from '../../../services/met/met.query';
import { useUpdateMetDiscountMutation } from '../../../services/met/met.mutation';
import Screen from '../../../components/Screen';

const DiscountUserSelect = ({ route, navigation }: any) => {
  const { data, isLoading } = useRecentMetsQuery();
  const { mutate } = useUpdateMetDiscountMutation();

  return (
    <Screen statusBarStyle="dark-content"><ScrollView style={{ backgroundColor: '#fff', paddingTop: 20, paddingHorizontal: 20 }}>
      <Header showBackIcon title="Select User 2" />

      <View className="h-10" />

      <Text className={text({ type: 'r12', class: 'mb-5 text-center' })}>
        These are friends which you recently met in the last 7 days. Select anyone of them to obtain
        a shopping discount.
      </Text>

      {data?.data?.data?.map((item: any, i: number) => (
        <View key={i} className="flex-row items-center mb-5">
          <Image
            source={{
              uri: item?.user?.photo,
            }}
            resizeMode="cover"
            className="h-14 w-14 rounded-full"
          />

          <Text className={text({ type: 'm18', class: 'ml-2 flex-1' })}>{item?.user.userName}</Text>

          <TouchableOpacity
            onPress={() => {
              const metId = item?.metId ?? item?.met;
              console.log(item, 'metId');
              if (!metId) {
                return;
              }
              mutate(metId);
              navigation.navigate('DiscountQrScreen', {
                user: item?.user,
                merchantId: route.params?.merchantId,
                metId,
              });
            }}
            className="bg-white border-2 rounded-full py-2 px-3"
          >
            <Text
              className={text({
                type: 'r15',
                class: 'text-black uppercase font-[700]',
              })}
            >
              Select
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      {!isLoading && !data?.data?.data?.length ? (
        <View className="justify-center items-center mt-40">
          <Text className="text-13 text-center">
            You have not met any people in last seven days or you already availed the discount with
            one of them.
          </Text>
        </View>
      ) : null}
    </ScrollView></Screen>
  );
};

export default DiscountUserSelect;
