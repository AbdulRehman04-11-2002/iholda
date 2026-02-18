import { ScrollView, View } from 'react-native';
import { Text } from 'react-native';
import MenuItem from './MenuItem';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import Screen from '../../../components/Screen';

interface Props {
  id: string;
  cartBarVisible?: boolean;
}

const CART_BAR_HEIGHT = 69 + 24;

const Menu = ({ id, cartBarVisible }: Props) => {
  const { data } = useRestaurantMenuQuery(id);
  const menus = data?.data?.products ?? [];
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1">
      <ScrollView
        style={{
          backgroundColor: '#fff',
          paddingTop: 20,
          paddingHorizontal: 18,
          paddingBottom: cartBarVisible ? CART_BAR_HEIGHT : 0,
        }}
      >
        <View className="flex-row flex-wrap justify-between">
          {menus.length > 0 &&
            menus?.map((item: any) => {
              return <MenuItem item={item} key={item?._id} shopId={id} />;
            })}
        </View>
      </ScrollView>
    </View></Screen>
  );
};

export default Menu;
