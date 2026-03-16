import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import BasketScreen from './screens/BasketScreen';
import WishlistScreen from './screens/WishlistScreen';
import BuyRequestScreen from './screens/BuyRequestScreen';
import SavedScreen from './screens/SavedScreen';
import PastOrderScreen from './screens/PastOrderScreen';
import Screen from '../../components/Screen';

const SHOP_ACTIVITY_TABS = [
  { name: 'Basket', component: BasketScreen },
  { name: 'Wish list', component: WishlistScreen },
  { name: 'Buy Requests', component: BuyRequestScreen },
  { name: 'Saved', component: SavedScreen },
  { name: 'Past orders', component: PastOrderScreen },
];

const Header = () => {
  const navigation = useNavigation();
  
  return (
    <View className="bg-white px-4 pt-2 pb-0 flex-row items-center justify-between">
      <TouchableOpacity className="p-2" onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      <Text className="text-lg font-medium">Shop activity</Text>
      <TouchableOpacity className="p-2">
        <Icon name="help-outline" size={24} color="#000" />
      </TouchableOpacity>
    </View>
  );
};

// Custom Tab Bar component
const CustomTabBar = ({ activeTab, setActiveTab }) => {
  return (
    <View className="flex-row border-b border-gray-200">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {SHOP_ACTIVITY_TABS.map((tab, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setActiveTab(index)}
            className={`py-2 px-4 ${activeTab === index ? 'border-b-2 border-black' : ''}`}
          >
            <Text
              className={`${
                activeTab === index ? 'text-black font-medium' : 'text-gray-500'
              } text-sm`}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export const ShopActivity = ({ route }: any) => {
  const resolvedInitialTab = useMemo(() => {
    const requestedTab = route?.params?.initialTab;
    if (typeof requestedTab !== 'string') {
      return 0;
    }

    const matchedIndex = SHOP_ACTIVITY_TABS.findIndex(tab => tab.name === requestedTab);
    return matchedIndex >= 0 ? matchedIndex : 0;
  }, [route?.params?.initialTab]);
  const [activeTab, setActiveTab] = useState(resolvedInitialTab);

  useEffect(() => {
    setActiveTab(resolvedInitialTab);
  }, [resolvedInitialTab]);

  const ActiveScreenComponent = SHOP_ACTIVITY_TABS[activeTab]?.component ?? BasketScreen;

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <Header />
        <CustomTabBar activeTab={activeTab} setActiveTab={setActiveTab} />
        <View className="flex-1">
          <ActiveScreenComponent />
        </View>
      </View>
    </Screen>
  );
};
