import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { Image } from 'react-native';
import { text } from '../../../theme/text';
import MeetupsList from '../components/communityPoints/MeetupsList';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Api from '../../../services/Api';
import { useRoute } from '@react-navigation/native';
import Screen from '../../../components/Screen';

const Meetups = () => {
  const [data, setData] = React.useState([]);
  const { user2 }: any = useRoute()?.params || {};
  const { user } = useSelector(userSelector);

  const getData = async () => {
    if (user2?._id) {
      const response: any = await Api.getMetsForUsers(user?._id, user2?._id);
      setData(response?.data?.data);
      return;
    }
    const response: any = await Api.getMetUserList(user?._id);
    console.log('my response', response?.data?.data);
    setData(response?.data?.data);
  };

  React.useEffect(() => {
    getData();
  }, []);
  return (
    <Screen>
      <View className="px-5 pt-7 flex-1">
        <CommunityPointHeader label="Meetups" />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="py-8">
            <MeetupsList data={data} />
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

export default Meetups;
