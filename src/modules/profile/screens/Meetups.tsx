import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { Image } from 'react-native';
import { text } from '../../../theme/text';
import MeetupsList from '../components/communityPoints/MeetupsList';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Api from '../../../services/Api';

const Meetups = () => {
  const [data, setData] = React.useState([]);
  const { user } = useSelector(userSelector);
  console.log('🚀 ~ Meetups ~ user:', user);

  const getData = async () => {
    const response: any = await Api.getMetUserList(user?._id);
    console.log('my response', response?.data?.data);
    setData(response?.data?.data);
  };

  React.useEffect(() => {
    getData();
  }, []);
  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Meetups" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="py-8">
          <MeetupsList data={data} />
        </View>
      </ScrollView>
    </View>
  );
};

export default Meetups;
