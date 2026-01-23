import { Image, ScrollView, View } from 'react-native';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { Text } from 'react-native';
import { text } from '../../../theme/text';
import { useQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import MenuItem from './MenuItem';

interface Props {
  id: string;
}

const Menu = ({ id }: Props) => {
  const { data } = useQuery({
    queryKey: ['restaurantMenu', id],
    queryFn: () => Api.getRestaurantMenu(id),
  });
  const menus = data?.data?.cartpoMenus || [];
  return (
    <View className="flex-1">
      <ScrollView style={{ backgroundColor: '#fff', paddingTop: 20, paddingHorizontal: 18 }}>
        {/* {menus.length > 0 ? (
        menus.map((item: any, i: number) => (
          <View
            key={item._id}
            style={{
              flexDirection: 'row',
              padding: 10,
              shadowColor: '#000',
              shadowOffset: {
                width: 0,
                height: 1,
              },
              shadowOpacity: 0.2,
              shadowRadius: 1.41,

              elevation: 2,
              borderRadius: 15,
              margin: 5,
              backgroundColor: 'white',
              minHeight: 140,
              //           borderWidth: 1
            }}>
            <Image
              style={{ height: '100%', width: 130, borderRadius: 15 }}
              resizeMode="cover"
              source={{
                uri: getImageLink(item?.photos[0]?.mediaId),
              }}
            />

            <View style={{ paddingLeft: 10, flex: 1 }}>
              <Text className={text({ type: 'm18', class: 'pb-2 pt-3' })}>{item?.name}</Text>
              <Text className={text({ type: 'r15', class: 'pb-2' })} style={{ color: '#c4c4c4' }}>
                <Antdesign size={16} name="star" color={'#ffc859'} />
                <Antdesign size={16} name="star" color={'#ffc859'} />
                <Antdesign size={16} name="star" color={'#ffc859'} />
                <Antdesign size={16} name="star" color={'#ffc859'} />
                <Antdesign size={16} name="star" color={'#c4c4c4'} /> 12
              </Text>

              <Text className="pb-4">{item?.price}</Text>
            </View>
          </View>
        ))
      ) : (
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: '27%',
            marginHorizontal: 32,
          }}>
          <Text style={{ fontSize: 16, color: 'black', textAlign: 'center' }}>
            No menu items have been added by this restaurant yet.
          </Text>
        </View>
      )} */}
        <View className="flex-row flex-wrap justify-between">
          {menus.length > 0 &&
            menus?.map((item: any) => {
              return <MenuItem item={item} key={item?.id} />;
            })}
        </View>
      </ScrollView>
    </View>
  );
};

export default Menu;
