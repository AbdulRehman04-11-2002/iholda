import {View} from 'react-native';
import {NavigationProp, useNavigation} from '@react-navigation/native';
import Header from '../../../components/Header/Header';

import {MomentsStackParamList} from '../MomentsStackNavigator';
import Screen from '../../../components/Screen';

const MomentDetailsScreen = () => {
  const {} = useNavigation<NavigationProp<MomentsStackParamList>>();

  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1">
      <View className="bg-black px-7 pb-6">
        <Header showBackIcon />
      </View>
    </View></Screen>
  );
};

export default MomentDetailsScreen;
